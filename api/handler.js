import { presentationMeta, technologiesSeed, indiaProgressSeed, futureInnovationsSeed, researchItemsSeed } from '../backend/seed/pptData.js';
import { getAnalyticsOverview, runPrediction } from '../backend/services/analyticsService.js';

const lists = Object.fromEntries(Object.entries({
  technologies: technologiesSeed, 'india-progress': indiaProgressSeed,
  'future-innovations': futureInnovationsSeed, research: researchItemsSeed,
}).map(([key, records]) => [key, records.map((record, i) => ({ ...record, _id: record.slug || String(i+1) }))]));
const searchFields = {
  technologies:['name','shortName','overview','category','indianStatus'],
  'india-progress':['title','summary','status'],
  'future-innovations':['name','description','workingMechanism'],
  research:['title','codeOrRef','technologyName','organizations','summary']
};
const mode = process.env.RAIL_DATABASE_MODE === 'enabled' ? 'database' : 'demo-read-only';
let dbPromise;
const response = (res, status, payload) => {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  return res.status(status).json(payload);
};
const ok = (res,data) => response(res,200,{success:true,data,mode});
const fail = (res,status,message) => response(res,status,{success:false,message,mode});
async function databaseApp() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('Database settings are incomplete.');
  if (!dbPromise) dbPromise = (async () => {
    const { connectDB } = await import('../backend/config/db.js');
    const { default: app } = await import('../backend/server.js');
    await connectDB(process.env.MONGODB_URI);
    return app;
  })().catch(err => {dbPromise = undefined; throw err;});
  return dbPromise;
}
export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname === '/api/handler' ? String(req.query?.__railpath || url.searchParams.get('__railpath') || '') : url.pathname.replace(/^\/api\/?/, '');
  const parts = path.split('/').filter(Boolean);
  const [resource, id] = parts;
  if (parts.length > 2) return fail(res,404,'Unknown API route.');
  if (resource === 'health' && req.method === 'GET' && !id && mode !== 'database') return response(res,200,{success:true,status:'ok',mode,service:'RailScope public reference and simulation API'});
  if (mode === 'database') {
    try {
      const app = await databaseApp();
      url.searchParams.delete('__railpath');
      req.url = '/api/' + path + (url.searchParams.size ? '?' + url.searchParams.toString() : '');
      return app(req,res);
    } catch { return fail(res,503,'Database unavailable or configuration incomplete.'); }
  }
  try {
    if (resource === 'analytics' && id === 'predict' && req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || typeof body !== 'object' || Array.isArray(body) || typeof body.mode !== 'string') return fail(res,400,'A valid prediction mode is required.');
      const {mode: predictionMode,...params} = body;
      return ok(res,runPrediction(predictionMode,params));
    }
    if (resource === 'auth' || resource === 'feedback' || req.method !== 'GET') return fail(res,503,'Hosted read-only demonstration: authentication, feedback and database writes require configured MongoDB Atlas.');
    if (resource === 'overview' && !id) return ok(res,{presentation:presentationMeta,counts:{technologies:lists.technologies.length,indiaProgress:lists['india-progress'].length,futureInnovations:lists['future-innovations'].length,researchItems:lists.research.length}});
    if (resource === 'analytics' && !id) return ok(res,getAnalyticsOverview());
    if (Object.hasOwn(lists, resource)) {
      let records=lists[resource];
      if (id) {
        const record=records.find(x=>x.slug===id || x._id===id);
        return record ? ok(res,record) : fail(res,404,'Record not found.');
      }
      for(const [key,field] of Object.entries({category:'category',stage:'horizonStage',type:'type',technology:'technologySlug'})) {
        const value=url.searchParams.get(key);
        if(value && value!=='All') records=records.filter(x=>x[field]===value);
      }
      const term=(url.searchParams.get('search')||'').trim().toLowerCase();
      if(term) records=records.filter(x=>searchFields[resource].some(k=>String(x[k]??'').toLowerCase().includes(term)));
      return ok(res,records);
    }
    return fail(res,404,'Unknown API route.');
  } catch (err) { return fail(res,err.statusCode===400 || err instanceof SyntaxError ? 400 : 500,err.statusCode===400 ? err.message : 'Unable to process the request.'); }
}
