import soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin")
S={
"vo1":["Collecting club dues is the worst part of running a club.","Awkward texts. Chasing people. Messy spreadsheets.","FlatDues fixes that.","Send one link. Members pay with Venmo, PayPal, Zelle, or Cash App.","And you see who's paid, at a glance.","Try it free. Link in the description."],
"vo2":["Club treasurers, these free tools will save you hours.","Work out fair dues with the calculator.","Write a friendly reminder in seconds.","Make payment links with the amount already filled in.","And turn it all into a clean meeting report.","All free. No signup. Link in the description."],
}
for name,lines in S.items():
    parts=[];t=0;times=[]
    for i,l in enumerate(lines):
        a,sr=k.create(l,voice="af_heart",speed=1.05,lang="en-us")
        times.append((round(t,2),round(t+len(a)/sr,2)))
        gap=0.35
        parts+= [a,np.zeros(int(sr*gap),dtype=a.dtype)]
        t+=len(a)/sr+gap
    sf.write(name+".wav",np.concatenate(parts),sr)
    print(name,round(t,2),times)
