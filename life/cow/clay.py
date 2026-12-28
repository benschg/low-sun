# python clay.py step out.npz : the bare shape
import sys,time,numpy as np
from shape import *
t=time.time();B=body();P,F=mesh(B,float(sys.argv[1]),(-.46,-1.03,-.02),(.46,1.46,1.72));
if len(sys.argv)>3:Q,L=B.packed();P,F=finer(P,F,((P-HO)@HU>-.08)&((P-HO)@HV>-.26)&(P[:,1]>.93),Q,L)
T=P[F];print('points',len(P),'volume l %.0f'%(np.einsum('ij,ij->i',T[:,0],np.cross(T[:,1],T[:,2])).sum()/6*1000),P.min(0),P.max(0),'%.1f s'%(time.time()-t))
def globe(c,r,n=24):
    u,v=np.meshgrid(np.linspace(0,2*np.pi,2*n,endpoint=False),np.linspace(0,np.pi,n),indexing='ij');p=np.stack([np.cos(u)*np.sin(v),np.sin(u)*np.sin(v),np.cos(v)],-1).reshape(-1,3)*r+c;i=np.arange(2*n*n).reshape(2*n,n);a,b=i,np.roll(i,-1,0);return p,np.concatenate([np.stack([a[:,:-1],a[:,1:],b[:,1:]],-1).reshape(-1,3),np.stack([a[:,:-1],b[:,1:],b[:,:-1]],-1).reshape(-1,3)])
o={}
m=np.array([-1,1,1])
for n,q in(('l',1),('r',m)):o['P_e'+n],o['F_e'+n]=globe(EYE*q,ER);o['c_e'+n]=(.01,.008,.006)
def tubeh(side):
    C=np.array([a for a,_ in HORN]);r=np.array([b for _,b in HORN]);t=np.arange(len(C));from scipy.interpolate import CubicSpline as CS;q=np.linspace(0,len(C)-1,30);C=CS(t,C)(q);r=np.interp(q,t,r);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];U=np.cross(T,HU);U/=np.linalg.norm(U,axis=1)[:,None];V=np.cross(T,U);a=np.arange(16)*np.pi/8
    p=(C[:,None]+U[:,None]*(np.cos(a)*r[:,None])[...,None]+V[:,None]*(np.sin(a)*r[:,None])[...,None]).reshape(-1,3)*side;i=np.arange(30*16).reshape(30,16);j=np.roll(i,-1,1);return p,np.concatenate([np.stack([i[:-1],j[:-1],j[1:]],-1).reshape(-1,3),np.stack([i[:-1],j[1:],i[1:]],-1).reshape(-1,3)])
for n,q in(('l',np.ones(3)),('r',m)):o['P_h'+n],o['F_h'+n]=tubeh(q);o['c_h'+n]=(.5,.42,.3)
s,t=np.meshgrid(np.linspace(0,1,24),np.linspace(-1,1,17),indexing='ij')
for n,q in(('l',np.ones(3)),('r',m)):
    p=np.concatenate([earpoint(s,t,.004).reshape(-1,3),earpoint(s,t,-.004).reshape(-1,3)])*q;i=np.arange(24*17).reshape(24,17);f=np.concatenate([np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,3)]);o['P_a'+n]=p;o['F_a'+n]=np.concatenate([f,f+24*17]);o['c_a'+n]=(.33,.28,.24)
np.savez(sys.argv[2],P=P,F=F,**o)
