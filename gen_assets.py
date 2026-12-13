from PIL import Image, ImageDraw, ImageFont
import json, os, subprocess, tempfile, glob
os.makedirs('assets', exist_ok=True)
FONT="/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf"
if not os.path.exists(FONT):
    c=[p for p in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'rab' in p.lower()]
    FONT=c[0] if c else glob.glob('/usr/share/fonts/**/*.ttf',recursive=True)[0]
lessons=json.load(open('lessons.json'))
W,H,FPS,SECS=720,1280,24,7
for L in lessons:
    frames=[]
    for f in range(FPS*SECS):
        t=f/(FPS*SECS)
        im=Image.new('RGB',(W,H),(247,249,252)); d=ImageDraw.Draw(im)
        for x in range(0,W,40): d.line([(x,0),(x,H)],fill=(230,238,247))
        for y in range(0,H,40): d.line([(0,y),(W,y)],fill=(230,238,247))
        d.rounded_rectangle([70,300,W-70,H-330],26,fill=(16,42,52),outline=(33,182,240),width=6)
        prog=min(t*1.6,1.0)
        for i,frac in enumerate([0.25,0.55,0.85]):
            if prog>=frac:
                yy=340+i*120
                d.rounded_rectangle([110,yy,110+int((W-260)*0.86),yy+26],13,fill=(120,200,235))
        cx,cy=W*0.5,H*0.80; r=64
        d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(33,182,240))
        d.polygon([(cx-16,cy-26),(cx+28,cy),(cx-16,cy+26)],fill=(255,255,255))
        d.rounded_rectangle([40,40,W-40,250],28,fill=(11,16,32))
        f1=ImageFont.truetype(FONT,64); f2=ImageFont.truetype(FONT,32); f3=ImageFont.truetype(FONT,28)
        d.text((W/2,110),L["name"],font=f1,fill=(255,255,255),anchor="mm",language="ar",direction="rtl")
        d.text((W/2,190),L["sub"],font=f2,fill=(150,210,255),anchor="mm",language="ar",direction="rtl")
        d.text((W/2,H-56),"مقطع مؤقت   يتحل محله فيديو الدرس",font=f3,fill=(120,135,155),anchor="mm",language="ar",direction="rtl")
        frames.append(im)
    td=tempfile.mkdtemp()
    for i,im in enumerate(frames): im.save(f"{td}/f{i:04d}.png")
    out=f"assets/lesson_{L['id']}.mp4"
    subprocess.run(['ffmpeg','-y','-v','error','-framerate',str(FPS),'-i',f'{td}/f%04d.png','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
    print('wrote',out,os.path.getsize(out))
