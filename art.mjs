import {writeFileSync} from 'node:fs'
const save=(name,body,w,h)=>writeFileSync('public/'+name+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges">'+body+'</svg>')
const ink='151329',cream='fff4ce',gold='ffbe49',red='f4425a',mint='56f4c0'
let a=''
function box(x,y,w,h,c){a+='<path fill="#'+c+'" d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z"/>'}
function cut(x,y,w,h,c,k=1){box(x+k,y,w-2*k,h,c);box(x,y+k,w,h-2*k,c)}
function star(x,y,c){box(x,y-2,1,5,c);box(x-2,y,5,1,c)}
function gift(base,light,dark,tie,shine,shade){
 a=''
 cut(2,10,26,19,ink);box(3,12,24,16,base);box(4,13,2,14,light);box(23,13,4,15,dark);box(3,26,24,2,dark)
 box(2,14,26,2,ink);box(3,15,24,1,dark)
 cut(0,8,30,7,ink);box(1,9,28,5,base);box(1,9,26,1,light);box(1,10,2,3,light);box(26,9,3,5,dark)
 box(12,9,6,19,tie);box(12,9,2,19,shine);box(17,9,1,19,shade);box(12,14,6,2,shade);box(12,26,6,2,shade)
 for(const x of [4,16]){
 cut(x,2,10,8,ink,2);cut(x+1,3,8,6,tie,1);box(x+2,3,5,1,shine);box(x+3,5,4,2,shade);box(x+4,6,2,1,ink)
 }
 cut(11,5,8,5,ink);box(12,6,6,3,tie);box(13,6,3,1,shine)
 for(const x of [8,20])for(const y of [19,23])box(x,y,1,1,light)
 return a
}
const ruby=[red,'ff9790','ac204e'],pine=['17b698','78ffce','087075'],sun=[gold,cream,'df6727'],blue=['5796ff','b6eaff','374bb5'],purple=['ae70fc','efbbff','6733b5'],ice=['d5faff','ffffff','6eb7d5']
const presents=[[ruby,sun],[pine,ruby],[purple,ice],[sun,ruby],[blue,sun],[ice,pine],[ruby,ice],[pine,sun]].map(([b,t])=>gift(...b,...t))
presents.forEach((g,i)=>save('gift'+i,g,30,30))
a=''
function fir(x,y){
 for(let j=0;j<4;j++)for(let i=0;i<6+j;i++){
 let n=2+i*2+j*2
 box(x-n,y+j*10+i*2,n*2,3,ink)
 if(i>0){box(x-n+2,y+j*10+i*2,n*2-4,2,i===5+j?'095269':'128775');box(x-n+2,y+j*10+i*2,n-2,2,i<3?'92ffdb':'23c18b')}
 }
 for(let i=0;i<14;i++){let h=9+i*2.7;cut(x+Math.round(Math.sin(i*2.7)*h*.26),y+Math.floor(h),3,3,[gold,red,cream][i%3])}
 star(x,y-1,gold);star(x-1,y-2,cream)
}
fir(23,5);save('icon',a,46,54)
a=''
cut(10,95,148,5,'171331',2);cut(25,99,111,3,'302452')
fir(121,32)
for(let i=0;i<8;i++){box(67+i*5,91+Math.floor(4*Math.sin(i)),7,2,ink)}
// CRT housing, vents and front bezel
cut(40,25,72,61,ink,5);cut(43,27,67,57,'84647d',3);box(92,30,17,50,'bc9294');box(91,28,15,2,'e6b29a')
for(let i=0;i<5;i++)box(97+i*2,39,1,11,'614665')
cut(37,25,60,61,ink,3);cut(39,27,56,57,'dbb198',2);box(41,27,51,2,cream);box(39,29,53,51,'ffe4b9');box(39,33,2,45,cream)
cut(43,32,46,40,'936b70',3);cut(44,34,44,37,ink,3);cut(46,36,40,33,'073746',3)
for(let i=0;i<15;i++)box(48,38+i*2,36,1,'104654')
box(49,39,6,1,'578786');box(48,40,1,6,'578786')
// pixel skull
cut(55,41,22,18,mint,4);box(53,47,26,8,mint);box(59,56,14,8,mint)
for(const x of [57,69])cut(x,49,6,6,ink)
for(const x of [62,66,70])box(x,61,1,4,ink)
box(65,55,2,3,ink);box(59,42,12,1,cream)
box(44,76,15,2,'926575');cut(78,75,10,5,ink);box(80,76,6,2,mint)
cut(35,84,66,6,ink);box(37,85,62,3,'a08185')
for(let i=0;i<5;i++){box(34-i*2,89+2*i,62+i*2,3,ink);box(36-i*2,89+2*i,58+i*2,2,'ebc69e');for(let j=0;j<11;j++)box(38-i*2+j*5,90+2*i,4,1,'79617a')}
box(45,96,23,1,cream);box(29,99,65,2,'92768a')
// floppy Santa hat
for(let i=0;i<12;i++){
 let x=68-i*3,y=3+i*2,w=15+i*4
 box(x,y,2,4,ink);box(x+w-2,y,2,4,ink);box(x+2,y+2,w-4,2,red);box(x+3,y+2,5,2,'ff8b79');box(x+w-9,y+2,7,2,'b62047')
}
for(let i=0;i<8;i++){box(84+i*2,5+i*2,3,4,ink);box(79+i*2,7+i*2,6,3,red)}
for(let i=0;i<8;i++){let x=32+i*8,y=25-Math.floor(i/2);cut(x,y,12,10,ink,2);cut(x+1,y+1,10,8,'e7c9bd',2);cut(x+1,y+1,9,6,'fff5db',1)}
cut(92,19,13,13,ink,3);cut(93,20,11,11,'ffefce',3);box(96,21,5,2,'ffffff')
a+='<g transform="translate(7 70)">'+presents[0]+'</g><g transform="translate(106 76) scale(.8)">'+presents[3]+'</g><g transform="translate(125 68)">'+presents[4]+'</g>'
for(let [x,y] of [[15,52],[29,34],[121,13],[148,51],[6,64],[136,27],[51,9]])star(x,y,gold)
save('terminal',a,162,105)
