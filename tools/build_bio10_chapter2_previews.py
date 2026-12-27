#!/usr/bin/env python3
import base64,io,json
from pathlib import Path
from PIL import Image
root=Path("downloaded-extraction")
if not (root/"pages.jsonl").exists(): root=root/"arco-pdf-output"
if not (root/"pages.jsonl").exists(): raise SystemExit("pages.jsonl missing")
wanted=list(range(22,35))+list(range(381,400))
out=Path("arco-pdf-text-export/previews"); out.mkdir(parents=True,exist_ok=True)
made=0
for line in (root/"pages.jsonl").read_text(encoding="utf-8",errors="replace").splitlines():
 try: rec=json.loads(line)
 except Exception: continue
 p=int(rec.get("page",0))
 if p not in wanted: continue
 imgs=rec.get("images") or []
 if not imgs: continue
 src=root/imgs[0]
 if not src.exists(): continue
 try:
  im=Image.open(src).convert("RGB")
  if im.width>1100:
   h=round(im.height*1100/im.width); im=im.resize((1100,h),Image.Resampling.LANCZOS)
  buf=io.BytesIO(); im.save(buf,format="JPEG",quality=72,optimize=True)
  (out/f"page-{p:03d}.jpg.b64").write_text(base64.b64encode(buf.getvalue()).decode("ascii"),encoding="ascii")
  made+=1
 except Exception as e: print("preview warning",p,str(e))
print("preview_pages",made)
