// Paints one spiral galaxy seen from above: old warm disc, young blue star groups stretched by rotation, dust that dims and reddens, a bright core.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <stdint.h>
#include <string.h>
static uint64_t S; static inline double U(){S^=S<<13;S^=S>>7;S^=S<<17;return (S>>11)*(1.0/9007199254740992.0);}
static double G(){double u=U()+1e-12,v=U();return sqrt(-2*log(u))*cos(6.283185307*v);}
static int N; static float *Y,*H,*D,*O; // young, pink regions, dust, resolved old stars
static inline void put(float*b,double x,double y,double w){double px=(x*0.5+0.5)*N-0.5,py=(y*0.5+0.5)*N-0.5;int i=floor(px),j=floor(py);if(i<0||j<0||i>=N-1||j>=N-1)return;double f=px-i,g=py-j;float*p=b+(size_t)j*N+i;p[0]+=w*(1-f)*(1-g);p[1]+=w*f*(1-g);p[N]+=w*(1-f)*g;p[N+1]+=w*f*g;}
static uint32_t hs;static double h2(int x,int y){uint32_t h=x*374761393u+y*668265263u+hs;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777216.0;}
static double ns(double x,double y){int i=floor(x),j=floor(y);double f=x-i,g=y-j;f=f*f*f*(f*(f*6-15)+10);g=g*g*g*(g*(g*6-15)+10);return (h2(i,j)*(1-f)+h2(i+1,j)*f)*(1-g)+(h2(i,j+1)*(1-f)+h2(i+1,j+1)*f)*g;}
static double fbm(double x,double y,int o){double s=0,a=.5;for(int k=0;k<o;k++){s+=a*ns(x,y);double t=1.6*x+1.2*y+3.1;y=-1.2*x+1.6*y+1.7;x=t;a*=.5;}return s;}
static double rid(double x,double y,int o){double s=0,a=.5;for(int k=0;k<o;k++){double n=1-fabs(2*ns(x,y)-1);s+=a*n*n;double t=1.6*x+1.2*y+5.3;y=-1.2*x+1.6*y+2.9;x=t;a*=.5;}return s;}
int main(int c,char**v){
  N=atoi(v[1]);int seed=atoi(v[2]),arms=atoi(v[3]);double pitch=atof(v[4])*M_PI/180,tight=atof(v[5]),bulge=atof(v[6]),dust=atof(v[7]),floc=atof(v[8]),bar=atof(v[9]);const char*out=v[10];
  S=88172645463325252ULL^((uint64_t)seed*2654435761ULL);hs=seed*7919;for(int i=0;i<20;i++)U();
  size_t P=(size_t)N*N;Y=calloc(P,4);H=calloc(P,4);D=calloc(P,4);O=calloc(P,4);double k=1/tan(pitch),r0=0.07+bar*0.16,sc=(double)N/2048;
  double hd=0.23; // disc scale length
  // young star groups
  int groups=floc>0?9000:9000;double area=sc*sc;
  for(int g=0;g<groups;g++){
    double r=-hd*1.35*log(1-U()*0.985);if(r<r0||r>0.93)continue;
    double loose=U()<0.10+0.42*floc;double arm=(int)(U()*arms)*2*M_PI/arms;
    double wob=(fbm(r*5+arm*3,arm*1.7,3)-0.5)*1.1*(0.4+floc);
    double off=G()*(0.13+0.10*U())*tight*(1+0.5*r);if(U()<0.2)off=fabs(off)*2.6+0.12;
    double a=loose?U()*2*M_PI:arm+k*log(r/r0)+wob+off;
    double size=(0.004+0.026*pow(U(),2.0))*(0.6+r),lum=pow(U()+0.02,-0.75);if(lum>14)lum=14;double age=U()*0.75+0.08;
    int n=(int)((60+900*pow(size/0.02,1.3))*lum*0.55*(sc>0.6?1:0.6));double fade=exp(-r/0.75)*(0.30+0.70*(1-exp(-pow(r/0.33,2))))*(r>0.75?exp(-pow((r-0.75)/0.09,2)):1);
    for(int i=0;i<n;i++){double dr=G()*size,dt=G()*size/r;double rr=r+dr;if(rr<0.01)continue;double aa=a+dt+age*k*0.92*log(rr/r)*1.0;double w=0.9*fade*(U()<0.02?6:1);put(Y,rr*cos(aa),rr*sin(aa),w*area*0.9);}
    if(!loose&&U()<0.085&&r>0.14){double s2=0.0014+0.0042*pow(U(),2);int m=260;double aa=a-0.03;for(int i=0;i<m;i++){double q=fabs(G());put(H,r*cos(aa)+G()*s2*(0.5+q),r*sin(aa)+G()*s2*(0.5+q),1.3*fade*area);}}
  }
  // resolved single stars
  int stars=(int)(260000*area);for(int i=0;i<stars;i++){double r=-hd*1.25*log(1-U()*0.99),a=U()*2*M_PI;if(r>0.95)continue;double l=pow(U()+0.004,-0.8);put(O,r*cos(a),r*sin(a),l*0.055*exp(-r*0.6)*(r>0.8?(0.95-r)/0.15:1));}
  // smooth light and dust, per dot
  uint8_t*I=malloc(P*3);float*R=malloc(P*12);
  #pragma omp parallel for schedule(dynamic,16)
  for(int j=0;j<N;j++)for(int i=0;i<N;i++){
    size_t q=(size_t)j*N+i;double x=(i+.5)/N*2-1,y=(j+.5)/N*2-1,r=sqrt(x*x+y*y)+1e-6,a=atan2(y,x);
    double w0=fbm(x*3+3,y*3+8,4)-0.47,turn=k*log(fmax(r,r0*0.6)/r0);double ph=a-turn;
    double cx=cos(ph)*r,sy=sin(ph)*r; // disc unwound, so that threads follow the arms
    double phase=arms*(ph+(fbm(r*5,2.2,3)-0.5)*0.5*floc+w0*0.55);
    double arm=pow(0.5+0.5*cos(phase),1.6),lane=exp(-pow((fmod(phase+20*M_PI+0.62,2*M_PI)>M_PI?fmod(phase+20*M_PI+0.62,2*M_PI)-2*M_PI:fmod(phase+20*M_PI+0.62,2*M_PI))/0.52,2));
    double edge=r>0.62?exp(-pow((r-0.62)/0.17,2)):1;
    double disc=exp(-r/hd)*edge,fil=rid(cx*7+4,sy*7+2,7),fil2=rid(x*15+w0*3,y*15,6),soft=fbm(cx*5+9,sy*5,6);
    double smooth_y=disc*(0.06+0.62*arm*(0.35+1.1*soft))*(1-exp(-pow(r/(r0*1.7),2)));
    double tau=dust*edge*(1-exp(-pow(r/(r0*0.95),2)))*exp(-r/0.75)*( 2.5*lane*(0.22+2.0*fil*fil) + 1.9*pow(fil,2.2)*(0.35+0.65*arm) + 0.5*fil2*fil2 );
    double bx=x*cos(0.6)+y*sin(0.6),by=-x*sin(0.6)+y*cos(0.6);double rb=bar>0?sqrt(bx*bx/(1+7*bar)+by*by*1.4):r;
    double b=bulge*0.062;double bul=13.0*exp(-pow(rb/(b*0.62),0.62)*2.3)+0.62*exp(-rb/(b*2.1));
    double tr=exp(-tau*0.62),tg=exp(-tau*0.95),tb=exp(-tau*1.38),fr=0.16;
    tr=fr+(1-fr)*tr;tg=fr+(1-fr)*tg;tb=fr+(1-fr)*tb;double bt=1-0.55*(1-tg);
    double yo=Y[q]*0.62+smooth_y*0.62,ol=disc*0.62+O[q]*0.8,h=H[q]*0.5;
    double cr=(yo*0.69+ol*0.95+h*1.00)*tr+bul*1.00*bt,cg=(yo*0.85+ol*0.78+h*0.52)*tg+bul*0.83*bt,cb=(yo*1.16+ol*0.58+h*0.55)*tb+bul*0.62*bt*bt;
    double lim=1-pow(fmin(1,fmax(0,(r-0.80)/0.18)),2);if(r>0.98)lim=0;R[q*3]=cr*lim;R[q*3+1]=cg*lim;R[q*3+2]=cb*lim;}
  // light spill: blurred copy at a quarter of the size
  int M=N/4;float*B=calloc((size_t)M*M*3,4),*T=malloc((size_t)M*M*12);for(int j=0;j<M*4;j++)for(int i=0;i<M*4;i++)for(int e=0;e<3;e++)B[((j/4)*M+i/4)*3+e]+=fmin(R[((size_t)j*N+i)*3+e],6)/16;
  int rad=(int)(9*sc)+1;for(int pass=0;pass<3;pass++){for(int j=0;j<M;j++)for(int e=0;e<3;e++){double s=0;for(int i=-rad;i<M;i++){if(i+rad<M)s+=B[(j*M+i+rad)*3+e];if(i-rad-1>=0)s-=B[(j*M+i-rad-1)*3+e];if(i>=0)T[(j*M+i)*3+e]=s/(2*rad+1);}}
    for(int i=0;i<M;i++)for(int e=0;e<3;e++){double s=0;for(int j=-rad;j<M;j++){if(j+rad<M)s+=T[((j+rad)*M+i)*3+e];if(j-rad-1>=0)s-=T[((j-rad-1)*M+i)*3+e];if(j>=0)B[(j*M+i)*3+e]=s/(2*rad+1);}}}
  for(int j=0;j<N;j++)for(int i=0;i<N;i++){double L[3];double u=fmin(M-1.001,fmax(0,(i+.5)/4-.5)),w=fmin(M-1.001,fmax(0,(j+.5)/4-.5));int a=u,b=w;double f=u-a,g=w-b;double x=(i+.5)/N*2-1,y=(j+.5)/N*2-1,r=sqrt(x*x+y*y);double lim=r>0.98?0:1-pow(fmin(1,fmax(0,(r-0.7)/0.28)),2);
    for(int e=0;e<3;e++){double bl=(B[(b*M+a)*3+e]*(1-f)+B[(b*M+a+1)*3+e]*f)*(1-g)+(B[((b+1)*M+a)*3+e]*(1-f)+B[((b+1)*M+a+1)*3+e]*f)*g;L[e]=R[((size_t)j*N+i)*3+e]*0.86+bl*0.22*lim;}
    double m=(L[0]+L[1]+L[2])/3+1e-9,st=asinh(m*5.6)/asinh(5.6*3.9);double mx=0;for(int e=0;e<3;e++){L[e]*=st/m;if(L[e]>mx)mx=L[e];}
    for(int e=0;e<3;e++){double z=L[e];double q=fmax(0,st-0.55)/0.45;q=fmin(1,q);z=z+(st-z)*0.75*q*q;z=1-exp(-z*1.55);z=pow(fmax(0,z/0.95),1.22);z=z*255+(U()-0.5)*(z>0.004?1:0);I[((size_t)j*N+i)*3+e]=z<0?0:z>255?255:(uint8_t)(z+.5);}}
  FILE*o=fopen(out,"wb");fprintf(o,"P6\n%d %d\n255\n",N,N);fwrite(I,1,P*3,o);fclose(o);return 0;}
