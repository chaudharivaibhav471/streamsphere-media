const {Worker}=require('bullmq'), IORedis=require('ioredis'),{Pool}=require('pg');
const connection=new IORedis(process.env.REDIS_URL||'redis://localhost:6379',{maxRetriesPerRequest:null});
const pool=new Pool({connectionString:process.env.DATABASE_URL});
new Worker('media-processing',async job=>{const {jobId}=job.data;await pool.query("UPDATE processing_jobs SET status='processing',attempts=attempts+1,updated_at=now() WHERE id=$1",[jobId]);try{await new Promise(r=>setTimeout(r,700));await pool.query("UPDATE processing_jobs SET status='completed',updated_at=now() WHERE id=$1",[jobId]);return {status:'completed'};}catch(e){await pool.query("UPDATE processing_jobs SET status='failed',error=$2,updated_at=now() WHERE id=$1",[jobId,e.message]);throw e;}},{connection,concurrency:2});
console.log('Media worker ready; processing is a sandbox simulation.');
