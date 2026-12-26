#include <math.h>
#include <stdlib.h>
// how much of the evening sun reaches each point of a net of heights
static float H(const float*h,int w,int n,float x,float y){if(x<0)x=0;if(y<0)y=0;if(x>w-1.001f)x=w-1.001f;if(y>n-1.001f)y=n-1.001f;int i=x,j=y;float u=x-i,v=y-j;const float*p=h+(size_t)j*w+i;return (p[0]*(1-u)+p[1]*u)*(1-v)+(p[w]*(1-u)+p[w+1]*u)*v;}
void vis(const float*h,int w,int n,float cell,double ox,double oy,double step,int W,int N,float sx,float sy,float tanel,float*out){
#pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<N;j++)for(int i=0;i<W;i++){float x=(ox+i*step)/cell,y=(oy+j*step)/cell,z=H(h,w,n,x,y)+1.5f,m=1e9f,t=cell*1.2f;
  while(t<14000){float X=x+sx*t/cell,Y=y+sy*t/cell;if(X<0||Y<0||X>w-1||Y>n-1)break;float d=(z+t*tanel-H(h,w,n,X,Y))/t;if(d<m)m=d;if(m<-.012f)break;t+=fmaxf(cell*.8f,t*.012f);}
  float q=(m+.0055f)/.011f;q=q<0?0:q>1?1:q;out[(size_t)j*W+i]=q*q*(3-2*q);}}
