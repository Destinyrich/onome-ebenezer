import { execute, query, queryOne } from './db';
import { handle, json, getPaging, pageResponse, likeTerm, readJson, HttpError } from './http';
import { requireAdmin } from './auth';
import { RESOURCES } from './adminConfig';

// ── validation / coercion ────────────────────────────────────────────────────
const REQUIRED = 'This field is required.';

function coerceField(f, raw) {
  const empty = raw === null || raw === '';
  switch (f.type) {
    case 'bool':
      return { value: raw === true || raw === 1 || raw === '1' || raw === 'true' ? 1 : 0 };
    case 'string': case 'text': case 'slug': case 'image': {
      const s = String(raw ?? '').trim();
      if (!s) return f.required ? { error: REQUIRED } : { value: f.type === 'image' ? null : '' };
      if (f.max && s.length > f.max) return { error: `Ensure this field has no more than ${f.max} characters.` };
      if (f.type === 'slug' && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)) return { error: 'Use lowercase letters, numbers and hyphens only.' };
      return { value: s };
    }
    case 'int': case 'fk': {
      if (empty) return f.required ? { error: REQUIRED } : { value: f.default !== undefined ? f.default : null };
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 0 || n > 2147483647) return { error: 'Enter a whole number (0 or more).' };
      return { value: n };
    }
    case 'decimal': {
      if (empty) return f.required ? { error: REQUIRED } : { value: null };
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0 || n >= 1e8) return { error: 'Enter a valid amount (0 or more).' };
      return { value: n.toFixed(2) };
    }
    case 'date': {
      if (empty) return { value: null };
      const ok = /^\d{4}-\d{2}-\d{2}$/.test(String(raw)) && !Number.isNaN(Date.parse(String(raw)));
      return ok ? { value: String(raw) } : { error: 'Enter a valid date.' };
    }
    case 'enum':
      return f.options.some(([v]) => v === raw) ? { value: raw } : { error: 'Choose a valid option.' };
    default:
      return { error: 'Unsupported field.' };
  }
}

export function coerceBody(resource, body, { partial }) {
  const values = {};
  const errors = {};
  for (const f of resource.fields) {
    const raw = body[f.name];
    if (raw === undefined) {
      if (!partial && f.required) errors[f.name] = [REQUIRED];
      continue;
    }
    const r = coerceField(f, raw);
    if (r.error) errors[f.name] = [r.error];
    else values[f.name] = r.value;
  }
  return { values, errors };
}

function dbError(e) {
  if (e.code === 'ER_DUP_ENTRY') {
    const field = /slug/.test(e.message) ? 'slug' : 'detail';
    return new HttpError(400, { [field]: [field === 'slug' ? 'This slug is already in use.' : 'That value already exists.'] });
  }
  if (e.code === 'ER_ROW_IS_REFERENCED_2') {
    return new HttpError(409, { detail: 'This item is used elsewhere (for example in orders) and can’t be deleted. Try hiding or unpublishing it instead.' });
  }
  if (e.code === 'ER_NO_REFERENCED_ROW_2') {
    return new HttpError(400, { detail: 'A selected related item no longer exists.' });
  }
  return e;
}

const normalize = (row) =>
  Object.fromEntries(Object.entries(row).map(([k, v]) => [k, k.startsWith('is_') ? !!v : v]));

// ── list ─────────────────────────────────────────────────────────────────────
export function listHandler({ select = 't.*', from, searchCols = [], orderBy = 't.id DESC', filters = {}, where = [] }) {
  return handle(async (request) => {
    await requireAdmin(request);
    const sp = request.nextUrl.searchParams;
    const conds = [...where];
    const args = [];
    for (const [param, col] of Object.entries(filters)) {
      const v = sp.get(param);
      if (v !== null && v !== '') { conds.push(`${col} = ?`); args.push(v); }
    }
    const search = sp.get('search');
    if (search && searchCols.length) {
      for (const term of search.split(/\s+/).filter(Boolean)) {
        conds.push(`(${searchCols.map((c) => `${c} LIKE ?`).join(' OR ')})`);
        args.push(...searchCols.map(() => likeTerm(term)));
      }
    }
    const whereSql = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const paging = getPaging(request, 20);
    const { n } = await queryOne(`SELECT COUNT(*) AS n FROM ${from} ${whereSql}`, args);
    const rows = await query(`SELECT ${select} FROM ${from} ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`, [
      ...args, paging.size, paging.offset,
    ]);
    return json(pageResponse(request, Number(n), rows.map(normalize), paging));
  });
}

export function deleteHandler(table, { guard } = {}) {
  return handle(async (request, { params }) => {
    const admin = await requireAdmin(request);
    const id = Number((await params).id);
    if (!Number.isInteger(id)) throw new HttpError(404, 'Not found.');
    if (guard) await guard(id, admin);
    let res;
    try {
      res = await execute(`DELETE FROM \`${table}\` WHERE id = ?`, [id]);
    } catch (e) {
      throw dbError(e);
    }
    if (res.affectedRows === 0) throw new HttpError(404, 'Not found.');
    return new Response(null, { status: 204 });
  });
}

// ── create / read / update / delete for the editable sections ───────────────
export function crud(key, { select = 't.*', from, searchCols, orderBy, filters, onCreate } = {}) {
  const resource = RESOURCES[key];
  const fromSql = from || `${resource.table} t`;

  const fetchOne = async (id) => {
    const row = await queryOne(`SELECT ${select} FROM ${fromSql} WHERE t.id = ?`, [id]);
    return row ? normalize(row) : null;
  };
  const idOf = async (params) => {
    const id = Number((await params).id);
    if (!Number.isInteger(id)) throw new HttpError(404, 'Not found.');
    return id;
  };

  const collection = {
    GET: listHandler({ select, from: fromSql, searchCols, orderBy, filters }),
    POST: handle(async (request) => {
      const admin = await requireAdmin(request);
      const { values, errors } = coerceBody(resource, await readJson(request), { partial: false });
      if (Object.keys(errors).length) throw new HttpError(400, errors);
      if (onCreate) Object.assign(values, onCreate(admin));
      let res;
      try {
        res = await execute(`INSERT INTO \`${resource.table}\` SET ?`, [values]);
      } catch (e) {
        throw dbError(e);
      }
      return json(await fetchOne(res.insertId), 201);
    }),
  };

  const update = handle(async (request, { params }) => {
    await requireAdmin(request);
    const id = await idOf(params);
    if (!(await fetchOne(id))) throw new HttpError(404, 'Not found.');
    const { values, errors } = coerceBody(resource, await readJson(request), { partial: true });
    if (Object.keys(errors).length) throw new HttpError(400, errors);
    if (Object.keys(values).length) {
      try {
        await execute(`UPDATE \`${resource.table}\` SET ? WHERE id = ?`, [values, id]);
      } catch (e) {
        throw dbError(e);
      }
    }
    return json(await fetchOne(id));
  });

  const item = {
    GET: handle(async (request, { params }) => {
      await requireAdmin(request);
      const row = await fetchOne(await idOf(params));
      if (!row) throw new HttpError(404, 'Not found.');
      return json(row);
    }),
    PUT: update,
    PATCH: update,
    DELETE: deleteHandler(resource.table),
  };

  return { collection, item };
}
