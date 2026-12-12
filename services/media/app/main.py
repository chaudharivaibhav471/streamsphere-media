import os, hashlib, mimetypes
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel, Field
app=FastAPI(title="StreamSphere Media & Recommendations",version="1.0.0")
UPLOAD=Path(os.getenv("UPLOAD_DIR","./uploads")); UPLOAD.mkdir(parents=True,exist_ok=True)
@app.get("/health")
def health(): return {"status":"ok","service":"streamsphere-media"}
@app.post("/media/inspect")
async def inspect(file: UploadFile=File(...)):
    if file.content_type not in {"video/mp4","video/webm","video/quicktime"}: raise HTTPException(415,"Unsupported media type")
    data=await file.read()
    if len(data)>100*1024*1024: raise HTTPException(413,"Test upload limit is 100 MB")
    digest=hashlib.sha256(data).hexdigest()
    safe=Path(file.filename or "upload.bin").name
    target=UPLOAD/f"{digest[:16]}_{safe}"
    target.write_bytes(data)
    return {"filename":safe,"size_bytes":len(data),"mime_type":file.content_type,"sha256":digest,"storage_key":str(target),"status":"uploaded","thumbnail":"placeholder-thumbnail.jpg","transcoding":"sandbox-simulated"}
class HistoryItem(BaseModel):
    content_id:str
    genre:str
    watched_minutes:float=Field(ge=0)
class RecommendRequest(BaseModel):
    history:list[HistoryItem]=[]
    catalog:list[dict]=[]
@app.post("/recommendations")
def recommendations(body:RecommendRequest):
    if not body.catalog: return {"items":[],"strategy":"empty-catalog"}
    scores={}
    for item in body.history: scores[item.genre]=scores.get(item.genre,0)+item.watched_minutes
    ranked=sorted(body.catalog,key=lambda c:(scores.get(c.get("genre",""),0),c.get("popularity",0)),reverse=True)
    return {"items":ranked[:10],"strategy":"genre-affinity" if scores else "popular-fallback"}
@app.post("/analytics/watch-summary")
def watch_summary(body:dict):
    events=body.get("events",[])
    total=sum(max(0,int(e.get("seconds",0))) for e in events)
    return {"event_count":len(events),"total_watch_seconds":total,"average_seconds":round(total/len(events),2) if events else 0}
