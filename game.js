var Ex=Object.create;var yf=Object.defineProperty;var wx=Object.getOwnPropertyDescriptor;var Ax=Object.getOwnPropertyNames;var Cx=Object.getPrototypeOf,Rx=Object.prototype.hasOwnProperty;var Px=(i,t)=>()=>{try{return t||i((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}},zc=(i,t)=>{for(var e in t)yf(i,e,{get:t[e],enumerable:!0})},Ix=(i,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Ax(t))!Rx.call(i,s)&&s!==e&&yf(i,s,{get:()=>t[s],enumerable:!(n=wx(t,s))||n.enumerable});return i};var h0=(i,t,e)=>(e=i!=null?Ex(Cx(i)):{},Ix(t||!i||!i.__esModule?yf(e,"default",{value:i,enumerable:!0}):e,i));var cm=Px((kP,am)=>{"use strict";var st={};st.generateIdentifier=function(){return Math.random().toString(36).substring(2,12)};st.localCName=st.generateIdentifier();st.splitLines=function(i){return i.trim().split(`
`).map(t=>t.trim())};st.splitSections=function(i){return i.split(`
m=`).map((e,n)=>(n>0?"m="+e:e).trim()+`\r
`)};st.getDescription=function(i){let t=st.splitSections(i);return t&&t[0]};st.getMediaSections=function(i){let t=st.splitSections(i);return t.shift(),t};st.matchPrefix=function(i,t){return st.splitLines(i).filter(e=>e.indexOf(t)===0)};st.parseCandidate=function(i){let t;i.indexOf("a=candidate:")===0?t=i.substring(12).split(" "):t=i.substring(10).split(" ");let e={foundation:t[0],component:{1:"rtp",2:"rtcp"}[t[1]]||t[1],protocol:t[2].toLowerCase(),priority:parseInt(t[3],10),ip:t[4],address:t[4],port:parseInt(t[5],10),type:t[7]};for(let n=8;n<t.length;n+=2)switch(t[n]){case"raddr":e.relatedAddress=t[n+1];break;case"rport":e.relatedPort=parseInt(t[n+1],10);break;case"tcptype":e.tcpType=t[n+1];break;case"ufrag":e.ufrag=t[n+1],e.usernameFragment=t[n+1];break;default:e[t[n]]===void 0&&(e[t[n]]=t[n+1]);break}return e};st.writeCandidate=function(i){let t=[];t.push(i.foundation);let e=i.component;e==="rtp"?t.push(1):e==="rtcp"?t.push(2):t.push(e),t.push(i.protocol.toUpperCase()),t.push(i.priority),t.push(i.address||i.ip),t.push(i.port);let n=i.type;return t.push("typ"),t.push(n),n!=="host"&&i.relatedAddress&&i.relatedPort!==void 0&&(t.push("raddr"),t.push(i.relatedAddress),t.push("rport"),t.push(i.relatedPort)),i.tcpType&&i.protocol.toLowerCase()==="tcp"&&(t.push("tcptype"),t.push(i.tcpType)),(i.usernameFragment||i.ufrag)&&(t.push("ufrag"),t.push(i.usernameFragment||i.ufrag)),"candidate:"+t.join(" ")};st.parseIceOptions=function(i){return i.substring(14).split(" ")};st.parseRtpMap=function(i){let t=i.substring(9).split(" "),e={payloadType:parseInt(t.shift(),10)};return t=t[0].split("/"),e.name=t[0],e.clockRate=parseInt(t[1],10),e.channels=t.length===3?parseInt(t[2],10):1,e.numChannels=e.channels,e};st.writeRtpMap=function(i){let t=i.payloadType;i.preferredPayloadType!==void 0&&(t=i.preferredPayloadType);let e=i.channels||i.numChannels||1;return"a=rtpmap:"+t+" "+i.name+"/"+i.clockRate+(e!==1?"/"+e:"")+`\r
`};st.parseExtmap=function(i){let t=i.substring(9).split(" ");return{id:parseInt(t[0],10),direction:t[0].indexOf("/")>0?t[0].split("/")[1]:"sendrecv",uri:t[1],attributes:t.slice(2).join(" ")}};st.writeExtmap=function(i){return"a=extmap:"+(i.id||i.preferredId)+(i.direction&&i.direction!=="sendrecv"?"/"+i.direction:"")+" "+i.uri+(i.attributes?" "+i.attributes:"")+`\r
`};st.parseFmtp=function(i){let t={},e=i.substring(i.indexOf(" ")+1).split(";");for(let n=0;n<e.length;n++){let[s,...r]=e[n].trim().split("=");t[s.trim()]=r.length?r.join("="):void 0}return t};st.writeFmtp=function(i){let t="",e=i.payloadType;if(i.preferredPayloadType!==void 0&&(e=i.preferredPayloadType),i.parameters&&Object.keys(i.parameters).length){let n=[];Object.keys(i.parameters).forEach(s=>{i.parameters[s]!==void 0?n.push(s+"="+i.parameters[s]):n.push(s)}),t+="a=fmtp:"+e+" "+n.join(";")+`\r
`}return t};st.parseRtcpFb=function(i){let t=i.substring(i.indexOf(" ")+1).split(" ");return{type:t.shift(),parameter:t.join(" ")}};st.writeRtcpFb=function(i){let t="",e=i.payloadType;return i.preferredPayloadType!==void 0&&(e=i.preferredPayloadType),i.rtcpFeedback&&i.rtcpFeedback.length&&i.rtcpFeedback.forEach(n=>{t+="a=rtcp-fb:"+e+" "+n.type+(n.parameter&&n.parameter.length?" "+n.parameter:"")+`\r
`}),t};st.parseSsrcMedia=function(i){let t=i.indexOf(" "),e={ssrc:parseInt(i.substring(7,t),10)},n=i.indexOf(":",t);return n>-1?(e.attribute=i.substring(t+1,n),e.value=i.substring(n+1)):e.attribute=i.substring(t+1),e};st.parseSsrcGroup=function(i){let t=i.substring(13).split(" ");return{semantics:t.shift(),ssrcs:t.map(e=>parseInt(e,10))}};st.getMid=function(i){let t=st.matchPrefix(i,"a=mid:")[0];if(t)return t.substring(6)};st.parseFingerprint=function(i){let t=i.substring(14).split(" ");return{algorithm:t[0].toLowerCase(),value:t[1].toUpperCase()}};st.getDtlsParameters=function(i,t){return{role:"auto",fingerprints:st.matchPrefix(i+t,"a=fingerprint:").map(st.parseFingerprint)}};st.writeDtlsParameters=function(i,t){let e="a=setup:"+t+`\r
`;return i.fingerprints.forEach(n=>{e+="a=fingerprint:"+n.algorithm+" "+n.value+`\r
`}),e};st.parseCryptoLine=function(i){let t=i.substring(9).split(" ");return{tag:parseInt(t[0],10),cryptoSuite:t[1],keyParams:t[2],sessionParams:t.slice(3)}};st.writeCryptoLine=function(i){return"a=crypto:"+i.tag+" "+i.cryptoSuite+" "+(typeof i.keyParams=="object"?st.writeCryptoKeyParams(i.keyParams):i.keyParams)+(i.sessionParams?" "+i.sessionParams.join(" "):"")+`\r
`};st.parseCryptoKeyParams=function(i){if(i.indexOf("inline:")!==0)return null;let t=i.substring(7).split("|");return{keyMethod:"inline",keySalt:t[0],lifeTime:t[1],mkiValue:t[2]?t[2].split(":")[0]:void 0,mkiLength:t[2]?t[2].split(":")[1]:void 0}};st.writeCryptoKeyParams=function(i){return i.keyMethod+":"+i.keySalt+(i.lifeTime?"|"+i.lifeTime:"")+(i.mkiValue&&i.mkiLength?"|"+i.mkiValue+":"+i.mkiLength:"")};st.getCryptoParameters=function(i,t){return st.matchPrefix(i+t,"a=crypto:").map(st.parseCryptoLine)};st.getIceParameters=function(i,t){let e=st.matchPrefix(i+t,"a=ice-ufrag:")[0],n=st.matchPrefix(i+t,"a=ice-pwd:")[0];return e&&n?{usernameFragment:e.substring(12),password:n.substring(10)}:null};st.writeIceParameters=function(i){let t="a=ice-ufrag:"+i.usernameFragment+`\r
a=ice-pwd:`+i.password+`\r
`;return i.iceLite&&(t+=`a=ice-lite\r
`),t};st.parseRtpParameters=function(i){let t={codecs:[],headerExtensions:[],fecMechanisms:[],rtcp:[]},n=st.splitLines(i)[0].split(" ");t.profile=n[2];for(let r=3;r<n.length;r++){let o=n[r],a=st.matchPrefix(i,"a=rtpmap:"+o+" ")[0];if(a){let c=st.parseRtpMap(a),l=st.matchPrefix(i,"a=fmtp:"+o+" ");switch(c.parameters=l.length?st.parseFmtp(l[0]):{},c.rtcpFeedback=st.matchPrefix(i,"a=rtcp-fb:"+o+" ").map(st.parseRtcpFb),t.codecs.push(c),c.name.toUpperCase()){case"RED":case"ULPFEC":t.fecMechanisms.push(c.name.toUpperCase());break;default:break}}}st.matchPrefix(i,"a=extmap:").forEach(r=>{t.headerExtensions.push(st.parseExtmap(r))});let s=st.matchPrefix(i,"a=rtcp-fb:* ").map(st.parseRtcpFb);return t.codecs.forEach(r=>{s.forEach(o=>{r.rtcpFeedback.find(c=>c.type===o.type&&c.parameter===o.parameter)||r.rtcpFeedback.push(o)})}),t};st.writeRtpDescription=function(i,t){let e="";e+="m="+i+" ",e+=t.codecs.length>0?"9":"0",e+=" "+(t.profile||"UDP/TLS/RTP/SAVPF")+" ",e+=t.codecs.map(s=>s.preferredPayloadType!==void 0?s.preferredPayloadType:s.payloadType).join(" ")+`\r
`,e+=`c=IN IP4 0.0.0.0\r
`,e+=`a=rtcp:9 IN IP4 0.0.0.0\r
`,t.codecs.forEach(s=>{e+=st.writeRtpMap(s),e+=st.writeFmtp(s),e+=st.writeRtcpFb(s)});let n=0;return t.codecs.forEach(s=>{s.maxptime>n&&(n=s.maxptime)}),n>0&&(e+="a=maxptime:"+n+`\r
`),t.headerExtensions&&t.headerExtensions.forEach(s=>{e+=st.writeExtmap(s)}),e};st.parseRtpEncodingParameters=function(i){let t=[],e=st.parseRtpParameters(i),n=e.fecMechanisms.indexOf("RED")!==-1,s=e.fecMechanisms.indexOf("ULPFEC")!==-1,r=st.matchPrefix(i,"a=ssrc:").map(h=>st.parseSsrcMedia(h)).filter(h=>h.attribute==="cname"),o=r.length>0&&r[0].ssrc,a,c=st.matchPrefix(i,"a=ssrc-group:FID").map(h=>h.substring(17).split(" ").map(f=>parseInt(f,10)));c.length>0&&c[0].length>1&&c[0][0]===o&&(a=c[0][1]),e.codecs.forEach(h=>{if(h.name.toUpperCase()==="RTX"&&h.parameters.apt){let u={ssrc:o,codecPayloadType:parseInt(h.parameters.apt,10)};o&&a&&(u.rtx={ssrc:a}),t.push(u),n&&(u=JSON.parse(JSON.stringify(u)),u.fec={ssrc:o,mechanism:s?"red+ulpfec":"red"},t.push(u))}}),t.length===0&&o&&t.push({ssrc:o});let l=st.matchPrefix(i,"b=");return l.length&&(l[0].indexOf("b=TIAS:")===0?l=parseInt(l[0].substring(7),10):l[0].indexOf("b=AS:")===0?l=parseInt(l[0].substring(5),10)*1e3*.95-2e3*8:l=void 0,t.forEach(h=>{h.maxBitrate=l})),t};st.parseRtcpParameters=function(i){let t={},e=st.matchPrefix(i,"a=ssrc:").map(r=>st.parseSsrcMedia(r)).filter(r=>r.attribute==="cname")[0];e&&(t.cname=e.value,t.ssrc=e.ssrc);let n=st.matchPrefix(i,"a=rtcp-rsize");t.reducedSize=n.length>0,t.compound=n.length===0;let s=st.matchPrefix(i,"a=rtcp-mux");return t.mux=s.length>0,t};st.writeRtcpParameters=function(i){let t="";return i.reducedSize&&(t+=`a=rtcp-rsize\r
`),i.mux&&(t+=`a=rtcp-mux\r
`),i.ssrc!==void 0&&i.cname&&(t+="a=ssrc:"+i.ssrc+" cname:"+i.cname+`\r
`),t};st.parseMsid=function(i){let t,e=st.matchPrefix(i,"a=msid:");if(e.length===1)return t=e[0].substring(7).split(" "),{stream:t[0],track:t[1]};let n=st.matchPrefix(i,"a=ssrc:").map(s=>st.parseSsrcMedia(s)).filter(s=>s.attribute==="msid");if(n.length>0)return t=n[0].value.split(" "),{stream:t[0],track:t[1]}};st.parseSctpDescription=function(i){let t=st.parseMLine(i),e=st.matchPrefix(i,"a=max-message-size:"),n;e.length>0&&(n=parseInt(e[0].substring(19),10)),isNaN(n)&&(n=65536);let s=st.matchPrefix(i,"a=sctp-port:");if(s.length>0)return{port:parseInt(s[0].substring(12),10),protocol:t.fmt,maxMessageSize:n};let r=st.matchPrefix(i,"a=sctpmap:");if(r.length>0){let o=r[0].substring(10).split(" ");return{port:parseInt(o[0],10),protocol:o[1],maxMessageSize:n}}};st.writeSctpDescription=function(i,t){let e=[];return i.protocol!=="DTLS/SCTP"?e=["m="+i.kind+" 9 "+i.protocol+" "+t.protocol+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctp-port:"+t.port+`\r
`]:e=["m="+i.kind+" 9 "+i.protocol+" "+t.port+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctpmap:"+t.port+" "+t.protocol+` 65535\r
`],t.maxMessageSize!==void 0&&e.push("a=max-message-size:"+t.maxMessageSize+`\r
`),e.join("")};st.generateSessionId=function(){return Math.random().toString().substr(2,22)};st.writeSessionBoilerplate=function(i,t,e){let n,s=t!==void 0?t:2;return i?n=i:n=st.generateSessionId(),`v=0\r
o=`+(e||"thisisadapterortc")+" "+n+" "+s+` IN IP4 127.0.0.1\r
s=-\r
t=0 0\r
`};st.getDirection=function(i,t){let e=st.splitLines(i);for(let n=0;n<e.length;n++)switch(e[n]){case"a=sendrecv":case"a=sendonly":case"a=recvonly":case"a=inactive":return e[n].substring(2);default:}return t?st.getDirection(t):"sendrecv"};st.getKind=function(i){return st.splitLines(i)[0].split(" ")[0].substring(2)};st.isRejected=function(i){return i.split(" ",2)[1]==="0"};st.parseMLine=function(i){let e=st.splitLines(i)[0].substring(2).split(" ");return{kind:e[0],port:parseInt(e[1],10),protocol:e[2],fmt:e.slice(3).join(" ")}};st.parseOLine=function(i){let e=st.matchPrefix(i,"o=")[0].substring(2).split(" ");return{username:e[0],sessionId:e[1],sessionVersion:parseInt(e[2],10),netType:e[3],addressType:e[4],address:e[5]}};st.isValidSDP=function(i){if(typeof i!="string"||i.length===0)return!1;let t=st.splitLines(i);for(let e=0;e<t.length;e++)if(t[e].length<2||t[e].charAt(1)!=="=")return!1;return!0};typeof am=="object"&&(am.exports=st)});var $0=0,od=1,Z0=2;var dr=1,J0=2,po=3,Ni=0,_n=1,bn=2,pr=0,mo=1,ad=2,cd=3,ld=4,K0=5;var mr=100,j0=101,Q0=102,tg=103,eg=104,ng=200,ig=201,sg=202,rg=203,hd=204,ud=205,og=206,ag=207,cg=208,lg=209,hg=210,ug=211,fg=212,dg=213,pg=214,vl=0,Sl=1,Ml=2,to=3,bl=4,Tl=5,El=6,wl=7,ih=0,mg=1,gg=2,vi=0,fd=1,dd=2,pd=3,md=4,gd=5,_d=6,yd=7;var xd=300,Ss=301,Vs=302,Ga=303,Wa=304,Al=1e3,qi=1001,Cl=1002,$e=1003,sh=1004;var vd=1005;var Gn=1006,_g=1007;var gr=1008;var Qn=1009,Sd=1010,Md=1011,go=1012,rh=1013,Ui=1014,ui=1015,Fi=1016,oh=1017,ah=1018,_r=1020,bd=35902,Td=35899,Ed=1021,wd=1022,Oi=1023,$i=1026,ji=1027,ch=1028,lh=1029,Hs=1030,hh=1031;var uh=1033,Xa=33776,qa=33777,Ya=33778,$a=33779,fh=35840,dh=35841,ph=35842,mh=35843,gh=36196,_h=37492,yh=37496,xh=37488,vh=37489,Za=37490,Sh=37491,Mh=37808,bh=37809,Th=37810,Eh=37811,wh=37812,Ah=37813,Ch=37814,Rh=37815,Ph=37816,Ih=37817,Lh=37818,Dh=37819,Nh=37820,Uh=37821,Fh=36492,Oh=36494,Bh=36495,kh=36283,zh=36284,Ja=36285,Vh=36286;var ca=2300,Rl=2301,yl=2302,$f=2303,Zf=2400,Jf=2401,Kf=2402;var yg=3200;var Hh=0,xg=1,Ms="",Vn="srgb",la="srgb-linear",ha="linear",Ee="srgb";var xl=7680;var vg=519,Sg=512,Mg=513,bg=514,Ad=515,Tg=516,Eg=517,Cd=518,Rd=519,wg=35044,Gh=35048;var Pd="300 es",_i=2e3,eo=2001;function Lx(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var Dx={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Dx.Float16Array=Float16Array);function Nx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ua(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ag(){let i=ua("canvas");return i.style.display="block",i}var u0={},no=null;function Id(...i){let t="THREE."+i.shift();no?no("log",t,...i):console.log(t,...i)}function Cg(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Xt(...i){i=Cg(i);let t="THREE."+i.shift();if(no)no("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Wt(...i){i=Cg(i);let t="THREE."+i.shift();if(no)no("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Yi(...i){let t=i.join(" ");t in u0||(u0[t]=!0,Xt(...i))}function Rg(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Pg={[vl]:vl,[Ml]:El,[bl]:bl,[to]:Tl,[Sl]:Sl,[El]:Ml,[wl]:wl,[Tl]:to},Zi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var xf=Math.PI/180,Pl=180/Math.PI;function _o(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ln[i&255]+Ln[i>>8&255]+Ln[i>>16&255]+Ln[i>>24&255]+"-"+Ln[t&255]+Ln[t>>8&255]+"-"+Ln[t>>16&15|64]+Ln[t>>24&255]+"-"+Ln[e&63|128]+Ln[e>>8&255]+"-"+Ln[e>>16&255]+Ln[e>>24&255]+Ln[n&255]+Ln[n>>8&255]+Ln[n>>16&255]+Ln[n>>24&255]).toLowerCase()}function te(i,t,e){return Math.max(t,Math.min(e,i))}function Ux(i,t){return(i%t+t)%t}function vf(i,t,e){return(1-e)*i+e*t}function Wh(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Ld(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Fx(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Ld(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Ox(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Ld(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var it=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ai=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],d=r[o+1],p=r[o+2],y=r[o+3];if(u!==y||c!==f||l!==d||h!==p){let g=c*f+l*d+h*p+u*y;g<0&&(f=-f,d=-d,p=-p,y=-y,g=-g);let m=1-a;if(g<.9995){let x=Math.acos(g),S=Math.sin(x);m=Math.sin(m*x)/S,a=Math.sin(a*x)/S,c=c*m+f*a,l=l*m+d*a,h=h*m+p*a,u=u*m+y*a}else{c=c*m+f*a,l=l*m+d*a,h=h*m+p*a,u=u*m+y*a;let x=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=x,l*=x,h*=x,u*=x}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+h*u+c*d-l*f,t[e+1]=c*p+h*f+l*u-a*d,t[e+2]=l*p+h*d+a*f-c*u,t[e+3]=h*p-a*u-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),f=c(n/2),d=c(s/2),p=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"YZX":this._x=f*h*u+l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u-f*d*p;break;case"XZY":this._x=f*h*u-l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u+f*d*p;break;default:Xt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(te(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(f0.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(f0.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Sf.copy(this).projectOnVector(t),this.sub(Sf)}reflect(t){return this.sub(Sf.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(te(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Sf=new C,f0=new ai,Qt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],y=s[0],g=s[3],m=s[6],x=s[1],S=s[4],v=s[7],M=s[2],T=s[5],_=s[8];return r[0]=o*y+a*x+c*M,r[3]=o*g+a*S+c*T,r[6]=o*m+a*v+c*_,r[1]=l*y+h*x+u*M,r[4]=l*g+h*S+u*T,r[7]=l*m+h*v+u*_,r[2]=f*y+d*x+p*M,r[5]=f*g+d*S+p*T,r[8]=f*m+d*v+p*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*o-a*l,f=a*c-h*r,d=l*r-o*c,p=e*u+n*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return t[0]=u*y,t[1]=(s*l-h*n)*y,t[2]=(a*n-s*o)*y,t[3]=f*y,t[4]=(h*e-s*c)*y,t[5]=(s*r-a*e)*y,t[6]=d*y,t[7]=(n*c-l*e)*y,t[8]=(o*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return Yi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Mf.makeScale(t,e)),this}rotate(t){return Yi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Mf.makeRotation(-t)),this}translate(t,e){return Yi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Mf.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Mf=new Qt,d0=new Qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),p0=new Qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bx(){let i={enabled:!0,workingColorSpace:la,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ee&&(s.r=ms(s.r),s.g=ms(s.g),s.b=ms(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ee&&(s.r=Qr(s.r),s.g=Qr(s.g),s.b=Qr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ms?ha:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[la]:{primaries:t,whitePoint:n,transfer:ha,toXYZ:d0,fromXYZ:p0,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Vn},outputColorSpaceConfig:{drawingBufferColorSpace:Vn}},[Vn]:{primaries:t,whitePoint:n,transfer:Ee,toXYZ:d0,fromXYZ:p0,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Vn}}}),i}var pe=Bx();function ms(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Qr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Or,Il=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Or===void 0&&(Or=ua("canvas")),Or.width=t.width,Or.height=t.height;let s=Or.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Or}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ua("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ms(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ms(e[n]/255)*255):e[n]=ms(e[n]);return{data:e,width:t.width,height:t.height}}else return Xt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},kx=0,io=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:kx++}),this.uuid=_o(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(bf(s[o].image)):r.push(bf(s[o]))}else r=bf(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function bf(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Il.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Xt("Texture: Unable to serialize Texture."),{})}var zx=0,Tf=new C,Wn=class i extends Zi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=qi,s=qi,r=Gn,o=gr,a=Oi,c=Qn,l=i.DEFAULT_ANISOTROPY,h=Ms){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:zx++}),this.uuid=_o(),this.name="",this.source=new io(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new it(0,0),this.repeat=new it(1,1),this.center=new it(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Tf).x}get height(){return this.source.getSize(Tf).y}get depth(){return this.source.getSize(Tf).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Xt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Xt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==xd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Al:t.x=t.x-Math.floor(t.x);break;case qi:t.x=t.x<0?0:1;break;case Cl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Al:t.y=t.y-Math.floor(t.y);break;case qi:t.y=t.y<0?0:1;break;case Cl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Wn.DEFAULT_IMAGE=null;Wn.DEFAULT_MAPPING=xd;Wn.DEFAULT_ANISOTROPY=1;var He=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=te(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],p=c[9],y=c[2],g=c[6],m=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-y)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+y)<.1&&Math.abs(p+g)<.1&&Math.abs(l+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(l+1)/2,v=(d+1)/2,M=(m+1)/2,T=(h+f)/4,_=(u+y)/4,b=(p+g)/4;return S>v&&S>M?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=T/n,r=_/n):v>M?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=T/s,r=b/s):M<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(M),n=_/r,s=b/r),this.set(n,s,r,e),this}let x=Math.sqrt((g-p)*(g-p)+(u-y)*(u-y)+(f-h)*(f-h));return Math.abs(x)<.001&&(x=1),this.x=(g-p)/x,this.y=(u-y)/x,this.z=(f-h)/x,this.w=Math.acos((l+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=te(this.x,t.x,e.x),this.y=te(this.y,t.y,e.y),this.z=te(this.z,t.z,e.z),this.w=te(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=te(this.x,t,e),this.y=te(this.y,t,e),this.z=te(this.z,t,e),this.w=te(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(te(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ll=class extends Zi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Gn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new He(0,0,t,e),this.scissorTest=!1,this.viewport=new He(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Wn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Gn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],c=a.images?a.images[0]:a.image;c.width=t,c.height=e,c.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new io(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ci=class extends Ll{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},fa=class extends Wn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=$e,this.minFilter=$e,this.wrapR=qi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Dl=class extends Wn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=$e,this.minFilter=$e,this.wrapR=qi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Ht=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,c,l,h,u,f,d,p,y,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,u,f,d,p,y,g)}set(t,e,n,s,r,o,a,c,l,h,u,f,d,p,y,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=c,m[2]=l,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=p,m[11]=y,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Br.setFromMatrixColumn(t,0).length(),r=1/Br.setFromMatrixColumn(t,1).length(),o=1/Br.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*h,d=o*u,p=a*h,y=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=d+p*l,e[5]=f-y*l,e[9]=-a*c,e[2]=y-f*l,e[6]=p+d*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*h,d=c*u,p=l*h,y=l*u;e[0]=f+y*a,e[4]=p*a-d,e[8]=o*l,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=y+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*h,d=c*u,p=l*h,y=l*u;e[0]=f-y*a,e[4]=-o*u,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=y-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*h,d=o*u,p=a*h,y=a*u;e[0]=c*h,e[4]=p*l-d,e[8]=f*l+y,e[1]=c*u,e[5]=y*l+f,e[9]=d*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*l,p=a*c,y=a*l;e[0]=c*h,e[4]=y-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=d*u+p,e[10]=f-y*u}else if(t.order==="XZY"){let f=o*c,d=o*l,p=a*c,y=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+y,e[5]=o*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=a*h,e[10]=y*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Vx,t,Hx)}lookAt(t,e,n){let s=this.elements;return ri.subVectors(t,e),ri.lengthSq()===0&&(ri.z=1),ri.normalize(),Ls.crossVectors(n,ri),Ls.lengthSq()===0&&(Math.abs(n.z)===1?ri.x+=1e-4:ri.z+=1e-4,ri.normalize(),Ls.crossVectors(n,ri)),Ls.normalize(),Vc.crossVectors(ri,Ls),s[0]=Ls.x,s[4]=Vc.x,s[8]=ri.x,s[1]=Ls.y,s[5]=Vc.y,s[9]=ri.y,s[2]=Ls.z,s[6]=Vc.z,s[10]=ri.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],y=n[6],g=n[10],m=n[14],x=n[3],S=n[7],v=n[11],M=n[15],T=s[0],_=s[4],b=s[8],R=s[12],E=s[1],L=s[5],I=s[9],D=s[13],U=s[2],B=s[6],G=s[10],k=s[14],J=s[3],X=s[7],j=s[11],ct=s[15];return r[0]=o*T+a*E+c*U+l*J,r[4]=o*_+a*L+c*B+l*X,r[8]=o*b+a*I+c*G+l*j,r[12]=o*R+a*D+c*k+l*ct,r[1]=h*T+u*E+f*U+d*J,r[5]=h*_+u*L+f*B+d*X,r[9]=h*b+u*I+f*G+d*j,r[13]=h*R+u*D+f*k+d*ct,r[2]=p*T+y*E+g*U+m*J,r[6]=p*_+y*L+g*B+m*X,r[10]=p*b+y*I+g*G+m*j,r[14]=p*R+y*D+g*k+m*ct,r[3]=x*T+S*E+v*U+M*J,r[7]=x*_+S*L+v*B+M*X,r[11]=x*b+S*I+v*G+M*j,r[15]=x*R+S*D+v*k+M*ct,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],y=t[7],g=t[11],m=t[15],x=c*d-l*f,S=a*d-l*u,v=a*f-c*u,M=o*d-l*h,T=o*f-c*h,_=o*u-a*h;return e*(y*x-g*S+m*v)-n*(p*x-g*M+m*T)+s*(p*S-y*M+m*_)-r*(p*v-y*T+g*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],h=t[10];return e*(o*h-a*l)-n*(r*h-a*c)+s*(r*l-o*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],y=t[13],g=t[14],m=t[15],x=e*a-n*o,S=e*c-s*o,v=e*l-r*o,M=n*c-s*a,T=n*l-r*a,_=s*l-r*c,b=h*y-u*p,R=h*g-f*p,E=h*m-d*p,L=u*g-f*y,I=u*m-d*y,D=f*m-d*g,U=x*D-S*I+v*L+M*E-T*R+_*b;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/U;return t[0]=(a*D-c*I+l*L)*B,t[1]=(s*I-n*D-r*L)*B,t[2]=(y*_-g*T+m*M)*B,t[3]=(f*T-u*_-d*M)*B,t[4]=(c*E-o*D-l*R)*B,t[5]=(e*D-s*E+r*R)*B,t[6]=(g*v-p*_-m*S)*B,t[7]=(h*_-f*v+d*S)*B,t[8]=(o*I-a*E+l*b)*B,t[9]=(n*E-e*I-r*b)*B,t[10]=(p*T-y*v+m*x)*B,t[11]=(u*v-h*T-d*x)*B,t[12]=(a*R-o*L-c*b)*B,t[13]=(e*L-n*R+s*b)*B,t[14]=(y*S-p*M-g*x)*B,t[15]=(h*M-u*S+f*x)*B,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,u=a+a,f=r*l,d=r*h,p=r*u,y=o*h,g=o*u,m=a*u,x=c*l,S=c*h,v=c*u,M=n.x,T=n.y,_=n.z;return s[0]=(1-(y+m))*M,s[1]=(d+v)*M,s[2]=(p-S)*M,s[3]=0,s[4]=(d-v)*T,s[5]=(1-(f+m))*T,s[6]=(g+x)*T,s[7]=0,s[8]=(p+S)*_,s[9]=(g-x)*_,s[10]=(1-(f+y))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=Br.set(s[0],s[1],s[2]).length(),a=Br.set(s[4],s[5],s[6]).length(),c=Br.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Ci.copy(this);let l=1/o,h=1/a,u=1/c;return Ci.elements[0]*=l,Ci.elements[1]*=l,Ci.elements[2]*=l,Ci.elements[4]*=h,Ci.elements[5]*=h,Ci.elements[6]*=h,Ci.elements[8]*=u,Ci.elements[9]*=u,Ci.elements[10]*=u,e.setFromRotationMatrix(Ci),n.x=o,n.y=a,n.z=c,this}makePerspective(t,e,n,s,r,o,a=_i,c=!1){let l=this.elements,h=2*r/(e-t),u=2*r/(n-s),f=(e+t)/(e-t),d=(n+s)/(n-s),p,y;if(c)p=r/(o-r),y=o*r/(o-r);else if(a===_i)p=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===eo)p=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=_i,c=!1){let l=this.elements,h=2/(e-t),u=2/(n-s),f=-(e+t)/(e-t),d=-(n+s)/(n-s),p,y;if(c)p=1/(o-r),y=o/(o-r);else if(a===_i)p=-2/(o-r),y=-(o+r)/(o-r);else if(a===eo)p=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=p,l[14]=y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Br=new C,Ci=new Ht,Vx=new C(0,0,0),Hx=new C(1,1,1),Ls=new C,Vc=new C,ri=new C,m0=new Ht,g0=new ai,Li=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(te(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-te(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(te(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-te(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(te(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-te(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Xt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return m0.makeRotationFromQuaternion(t),this.setFromRotationMatrix(m0,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return g0.setFromEuler(this),this.setFromQuaternion(g0,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Li.DEFAULT_ORDER="XYZ";var da=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Gx=0,_0=new C,kr=new ai,hs=new Ht,Hc=new C,jo=new C,Wx=new C,Xx=new ai,y0=new C(1,0,0),x0=new C(0,1,0),v0=new C(0,0,1),S0={type:"added"},qx={type:"removed"},zr={type:"childadded",child:null},Ef={type:"childremoved",child:null},wf=!0,Af=!0,Xn=class i extends Zi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Gx++}),this.uuid=_o(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new C,e=new Li,n=new ai,s=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ht},normalMatrix:{value:new Qt}}),this.matrix=new Ht,this.matrixWorld=new Ht,this.matrixAutoUpdate=wf,this.matrixWorldAutoUpdate=Af,this.matrixWorldNeedsUpdate=!1,this.layers=new da,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return kr.setFromAxisAngle(t,e),this.quaternion.multiply(kr),this}rotateOnWorldAxis(t,e){return kr.setFromAxisAngle(t,e),this.quaternion.premultiply(kr),this}rotateX(t){return this.rotateOnAxis(y0,t)}rotateY(t){return this.rotateOnAxis(x0,t)}rotateZ(t){return this.rotateOnAxis(v0,t)}translateOnAxis(t,e){return _0.copy(t).applyQuaternion(this.quaternion),this.position.add(_0.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(y0,t)}translateY(t){return this.translateOnAxis(x0,t)}translateZ(t){return this.translateOnAxis(v0,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(hs.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Hc.copy(t):Hc.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),jo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hs.lookAt(jo,Hc,this.up):hs.lookAt(Hc,jo,this.up),this.quaternion.setFromRotationMatrix(hs),s&&(hs.extractRotation(s.matrixWorld),kr.setFromRotationMatrix(hs),this.quaternion.premultiply(kr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Wt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(S0),zr.child=t,this.dispatchEvent(zr),zr.child=null):Wt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(qx),Ef.child=t,this.dispatchEvent(Ef),Ef.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),hs.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),hs.multiply(t.parent.matrixWorld)),t.applyMatrix4(hs),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(S0),zr.child=t,this.dispatchEvent(zr),zr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(jo,t,Wx),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(jo,Xx,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Yi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wf}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Yi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wf=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Yi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Af}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Yi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Af=t}};Xn.DEFAULT_UP=new C(0,1,0);var Ce=class extends Xn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Yx={type:"move"},so=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ce,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ce,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ce,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let y of t.hand.values()){let g=e.getJointPose(y,n),m=this._getHandJoint(l,y);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;l.inputState.pinching&&f>d+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Yx)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ce;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Ig={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ri={h:0,s:0,l:0},rr={h:0,s:0,l:0};function Cf(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Jt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Vn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,pe.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=pe.workingColorSpace){return this.r=t,this.g=e,this.b=n,pe.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=pe.workingColorSpace){if(t=Ux(t,1),e=te(e,0,1),n=te(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Cf(o,r,t+1/3),this.g=Cf(o,r,t),this.b=Cf(o,r,t-1/3)}return pe.colorSpaceToWorking(this,s),this}setStyle(t,e=Vn){function n(r){r!==void 0&&parseFloat(r)<1&&Xt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Xt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Xt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Vn){let n=Ig[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Xt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ms(t.r),this.g=ms(t.g),this.b=ms(t.b),this}copyLinearToSRGB(t){return this.r=Qr(t.r),this.g=Qr(t.g),this.b=Qr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Vn){return pe.workingToColorSpace(Dn.copy(this),t),Math.round(te(Dn.r*255,0,255))*65536+Math.round(te(Dn.g*255,0,255))*256+Math.round(te(Dn.b*255,0,255))}getHexString(t=Vn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=pe.workingColorSpace){pe.workingToColorSpace(Dn.copy(this),e);let n=Dn.r,s=Dn.g,r=Dn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=pe.workingColorSpace){return pe.workingToColorSpace(Dn.copy(this),e),t.r=Dn.r,t.g=Dn.g,t.b=Dn.b,t}getStyle(t=Vn){pe.workingToColorSpace(Dn.copy(this),t);let e=Dn.r,n=Dn.g,s=Dn.b;return t!==Vn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Ri),this.setHSL(Ri.h+t,Ri.s+e,Ri.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ri),t.getHSL(rr),Ri.s===0&&(Ri.h=rr.h),rr.s===0&&(rr.h=Ri.h);let n=vf(Ri.h,rr.h,e),s=vf(Ri.s,rr.s,e),r=vf(Ri.l,rr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Dn=new Jt;Jt.NAMES=Ig;var pa=class extends Xn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Li,this.environmentIntensity=1,this.environmentRotation=new Li,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Pi=new C,us=new C,Rf=new C,fs=new C,Vr=new C,Hr=new C,M0=new C,Pf=new C,If=new C,Lf=new C,Df=new He,Nf=new He,Uf=new He,qn=class i{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Pi.subVectors(t,e),s.cross(Pi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Pi.subVectors(s,e),us.subVectors(n,e),Rf.subVectors(t,e);let o=Pi.dot(Pi),a=Pi.dot(us),c=Pi.dot(Rf),l=us.dot(us),h=us.dot(Rf),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(l*c-a*h)*f,p=(o*h-a*c)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,fs)===null?!1:fs.x>=0&&fs.y>=0&&fs.x+fs.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,fs)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,fs.x),c.addScaledVector(o,fs.y),c.addScaledVector(a,fs.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return Df.setScalar(0),Nf.setScalar(0),Uf.setScalar(0),Df.fromBufferAttribute(t,e),Nf.fromBufferAttribute(t,n),Uf.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Df,r.x),o.addScaledVector(Nf,r.y),o.addScaledVector(Uf,r.z),o}static isFrontFacing(t,e,n,s){return Pi.subVectors(n,e),us.subVectors(t,e),Pi.cross(us).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Pi.subVectors(this.c,this.b),us.subVectors(this.a,this.b),Pi.cross(us).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Vr.subVectors(s,n),Hr.subVectors(r,n),Pf.subVectors(t,n);let c=Vr.dot(Pf),l=Hr.dot(Pf);if(c<=0&&l<=0)return e.copy(n);If.subVectors(t,s);let h=Vr.dot(If),u=Hr.dot(If);if(h>=0&&u<=h)return e.copy(s);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0&&c-h>0)return o=c/(c-h),e.copy(n).addScaledVector(Vr,o);Lf.subVectors(t,r);let d=Vr.dot(Lf),p=Hr.dot(Lf);if(p>=0&&d<=p)return e.copy(r);let y=d*l-c*p;if(y<=0&&l>=0&&p<=0)return a=l/(l-p),e.copy(n).addScaledVector(Hr,a);let g=h*p-d*u;if(g<=0&&u-h>=0&&d-p>=0)return M0.subVectors(r,s),a=(u-h)/(u-h+(d-p)),e.copy(s).addScaledVector(M0,a);let m=1/(g+y+f);return o=y*m,a=f*m,e.copy(n).addScaledVector(Vr,o).addScaledVector(Hr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Re=class{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ii.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ii.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ii.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ii):Ii.fromBufferAttribute(r,o),Ii.applyMatrix4(t.matrixWorld),this.expandByPoint(Ii);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Gc.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Gc.copy(n.boundingBox)),Gc.applyMatrix4(t.matrixWorld),this.union(Gc)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Ii),Ii.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Qo),Wc.subVectors(this.max,Qo),Gr.subVectors(t.a,Qo),Wr.subVectors(t.b,Qo),Xr.subVectors(t.c,Qo),!Ff($x,Gr,Wr,Xr,Wc)))return!1;Ds.subVectors(Wr,Gr),Ns.subVectors(Xr,Wr),or.subVectors(Gr,Xr);let e=[0,-Ds.z,Ds.y,0,-Ns.z,Ns.y,0,-or.z,or.y,Ds.z,0,-Ds.x,Ns.z,0,-Ns.x,or.z,0,-or.x,-Ds.y,Ds.x,0,-Ns.y,Ns.x,0,-or.y,or.x,0];return Ff(e,Gr,Wr,Xr,Wc)?(Xc.crossVectors(Ds,Ns),e=[Xc.x,Xc.y,Xc.z],Ff(e,Gr,Wr,Xr,Wc)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ii).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ii).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ds[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ds[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ds[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ds[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ds[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ds[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ds[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ds[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ds),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ds=[new C,new C,new C,new C,new C,new C,new C,new C],Ii=new C,Gc=new Re,Gr=new C,Wr=new C,Xr=new C,Ds=new C,Ns=new C,or=new C,Qo=new C,Wc=new C,Xc=new C,ar=new C,$x=[1,0,0,0,1,0,0,0,1];function Ff(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ar.fromArray(i,r);let a=s.x*Math.abs(ar.x)+s.y*Math.abs(ar.y)+s.z*Math.abs(ar.z),c=t.dot(ar),l=e.dot(ar),h=n.dot(ar);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var pn=new C,qc=new it,Zx=0,Ye=class extends Zi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Zx++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=wg,this.updateRanges=[],this.gpuType=ui,this.version=0,this._normalizationScale=t!==void 0?Ld(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)qc.fromBufferAttribute(this,e),qc.applyMatrix3(t),this.setXY(e,qc.x,qc.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)pn.fromBufferAttribute(this,e),pn.applyMatrix3(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)pn.fromBufferAttribute(this,e),pn.applyMatrix4(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)pn.fromBufferAttribute(this,e),pn.applyNormalMatrix(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)pn.fromBufferAttribute(this,e),pn.transformDirection(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Fx(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ox(t,this.array)}};var ma=class extends Ye{constructor(t,e,n){super(new Uint8Array(t),e,n)}};var ga=class extends Ye{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var _a=class extends Ye{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var he=class extends Ye{constructor(t,e,n){super(new Float32Array(t),e,n)}},Jx=new Re,ta=new C,Of=new C,gs=class{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Jx.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ta.subVectors(t,this.center);let e=ta.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ta,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Of.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ta.copy(t.center).add(Of)),this.expandByPoint(ta.copy(t.center).sub(Of))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Kx=0,gi=new Ht,Bf=new Xn,qr=new C,oi=new Re,ea=new Re,Wi=new C,Yc=new C,$c=new C,nn=class i extends Zi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Kx++}),this.uuid=_o(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Lx(t)?_a:ga)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Qt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return gi.makeRotationFromQuaternion(t),this.applyMatrix4(gi),this}rotateX(t){return gi.makeRotationX(t),this.applyMatrix4(gi),this}rotateY(t){return gi.makeRotationY(t),this.applyMatrix4(gi),this}rotateZ(t){return gi.makeRotationZ(t),this.applyMatrix4(gi),this}translate(t,e,n){return gi.makeTranslation(t,e,n),this.applyMatrix4(gi),this}scale(t,e,n){return gi.makeScale(t,e,n),this.applyMatrix4(gi),this}lookAt(t){return Bf.lookAt(t),Bf.updateMatrix(),this.applyMatrix4(Bf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(qr).negate(),this.translate(qr.x,qr.y,qr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new he(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Xt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Re);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Wt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];oi.setFromBufferAttribute(r),this.morphTargetsRelative?(Yc.addVectors(this.boundingBox.min,oi.min),$c.addVectors(this.boundingBox.max,oi.max),this.boundingBox.expandByPoint(Yc),this.boundingBox.expandByPoint($c)):(this.boundingBox.expandByPoint(oi.min),this.boundingBox.expandByPoint(oi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Wt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gs);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Wt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){let n=this.boundingSphere.center;if(oi.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];ea.setFromBufferAttribute(a),this.morphTargetsRelative?(Yc.addVectors(oi.min,ea.min),$c.addVectors(oi.max,ea.max),oi.expandByPoint(Yc),oi.expandByPoint($c)):(oi.expandByPoint(ea.min),oi.expandByPoint(ea.max))}oi.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Wi.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Wi));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Wi.fromBufferAttribute(a,l),c&&(qr.fromBufferAttribute(t,l),Wi.add(qr)),s=Math.max(s,n.distanceToSquared(Wi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Wt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Wt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Ye(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let R=0;R<n.count;R++)a[R]=new C,c[R]=new C;let h=new C,u=new C,f=new C,d=new it,p=new it,y=new it,g=new C,m=new C;function x(R,E,L){l[R]=l[E]=l[L]=1,h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,E),f.fromBufferAttribute(n,L),d.fromBufferAttribute(r,R),p.fromBufferAttribute(r,E),y.fromBufferAttribute(r,L),u.sub(h),f.sub(h),p.sub(d),y.sub(d);let I=1/(p.x*y.y-y.x*p.y);isFinite(I)&&(g.copy(u).multiplyScalar(y.y).addScaledVector(f,-p.y).multiplyScalar(I),m.copy(f).multiplyScalar(p.x).addScaledVector(u,-y.x).multiplyScalar(I),a[R].add(g),a[E].add(g),a[L].add(g),c[R].add(m),c[E].add(m),c[L].add(m))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let R=0,E=S.length;R<E;++R){let L=S[R],I=L.start,D=L.count;for(let U=I,B=Math.min(t.count,I+D);U<B;U+=3)x(t.getX(U+0),t.getX(U+1),t.getX(U+2))}let v=new C,M=new C,T=new C,_=new C;function b(R){T.fromBufferAttribute(s,R),_.copy(T);let E=a[R];v.copy(E),v.sub(T.multiplyScalar(T.dot(E))).normalize(),v.lengthSq()===0&&(Math.abs(_.x)<.9?v.set(1,0,0):v.set(0,1,0),v.crossVectors(_,v).normalize()),M.crossVectors(_,E);let I=M.dot(c[R])<0?-1:1;o.setXYZW(R,v.x,v.y,v.z,I)}for(let R=0,E=n.count;R<E;++R)l[R]&&b(R);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ye(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new C,r=new C,o=new C,a=new C,c=new C,l=new C,h=new C,u=new C;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),y=t.getX(f+1),g=t.getX(f+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,y),o.fromBufferAttribute(e,g),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,y),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(y,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Wi.fromBufferAttribute(t,e),Wi.normalize(),t.setXYZ(e,Wi.x,Wi.y,Wi.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h),d=0,p=0;for(let y=0,g=c.length;y<g;y++){a.isInterleavedBufferAttribute?d=c[y]*a.data.stride+a.offset:d=c[y]*h;for(let m=0;m<h;m++)f[p++]=l[d++]}return new Ye(f,h,u)}if(this.index===null)return Xt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var kf=new C,jx=new C,Qx=new Qt,Hn=class{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=kf.subVectors(n,e).cross(jx.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(kf),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Qx.getNormalMatrix(t),s=this.coplanarPoint(kf).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},tv=0,_s=class extends Zi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tv++}),this.uuid=_o(),this.name="",this.type="Material",this.blending=mo,this.side=Ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=hd,this.blendDst=ud,this.blendEquation=mr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Jt(0,0,0),this.blendAlpha=0,this.depthFunc=to,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=vg,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=xl,this.stencilZFail=xl,this.stencilZPass=xl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Xt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Xt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Jt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Hn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new it().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new it().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var ps=new C,zf=new C,Zc=new C,Jc=new C,ys=class{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ps)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ps.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ps.copy(this.origin).addScaledVector(this.direction,e),ps.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){zf.copy(t).add(e).multiplyScalar(.5),Zc.copy(e).sub(t).normalize(),Jc.copy(this.origin).sub(zf);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Zc),a=Jc.dot(this.direction),c=-Jc.dot(Zc),l=Jc.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*c-a,f=o*a-c,p=r*h,u>=0)if(f>=-p)if(f<=p){let y=1/h;u*=y,f*=y,d=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f<=-p?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l):f<=p?(u=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(zf).addScaledVector(Zc,f),d}intersectSphere(t,e){if(t.radius<0)return null;ps.subVectors(t.center,this.origin);let n=ps.dot(this.direction),s=ps.dot(ps)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ps)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,u=t.x-o.x,f=t.y-o.y,d=t.z-o.z,p=e.x-o.x,y=e.y-o.y,g=e.z-o.z,m=n.x-o.x,x=n.y-o.y,S=n.z-o.z,v=Math.abs(c),M=Math.abs(l),T=Math.abs(h),_,b,R,E,L,I,D,U,B,G,k,J;if(v>=M&&v>=T?(R=c,I=u,B=p,J=m,c>=0?(_=l,b=h,E=f,L=d,D=y,U=g,G=x,k=S):(_=h,b=l,E=d,L=f,D=g,U=y,G=S,k=x)):M>=T?(R=l,I=f,B=y,J=x,l>=0?(_=h,b=c,E=d,L=u,D=g,U=p,G=S,k=m):(_=c,b=h,E=u,L=d,D=p,U=g,G=m,k=S)):(R=h,I=d,B=g,J=S,h>=0?(_=c,b=l,E=u,L=f,D=p,U=y,G=m,k=x):(_=l,b=c,E=f,L=u,D=y,U=p,G=x,k=m)),R===0)return null;let X=_/R,j=b/R,ct=1/R,Tt=E-X*I,$t=L-j*I,Y=D-X*B,lt=U-j*B,wt=G-X*J,Ft=k-j*J,xt=wt*lt-Ft*Y,Ot=Tt*Ft-$t*wt,Ue=Y*$t-lt*Tt;if(s){if(xt<0||Ot<0||Ue<0)return null}else if((xt<0||Ot<0||Ue<0)&&(xt>0||Ot>0||Ue>0))return null;let zt=xt+Ot+Ue;if(zt===0)return null;let ne=ct*(xt*I+Ot*B+Ue*J);return(zt>0?ne<0:ne>0)?null:this.at(ne/zt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},wn=class extends _s{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Jt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Li,this.combine=ih,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},b0=new Ht,cr=new ys,Kc=new gs,T0=new C,jc=new C,Qc=new C,tl=new C,E0=new C,w0=new C,A0=new C,el=new it,nl=new it,il=new it,Vf=new He,sl=new He,C0=new C,rl=new C,Ge=class extends Xn{constructor(t=new nn,e=new wn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let c=this.morphTargetInfluences;if(o&&c){sl.setScalar(0);for(let l=0,h=o.length;l<h;l++){let u=c[l];u!==0&&(Vf.fromBufferAttribute(o[l],e),a?sl.addScaledVector(Vf,u):sl.addScaledVector(Vf.sub(n),u))}n.add(sl)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Kc.copy(n.boundingSphere),Kc.applyMatrix4(r),cr.copy(t.ray).recast(t.near),!(Kc.containsPoint(cr.origin)===!1&&(cr.intersectSphere(Kc,T0)===null||cr.origin.distanceToSquared(T0)>(t.far-t.near)**2))&&(b0.copy(r).invert(),cr.copy(t.ray).applyMatrix4(b0),!(n.boundingBox!==null&&cr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,cr)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,y=f.length;p<y;p++){let g=f[p],m=o[g.materialIndex],x=Math.max(g.start,d.start),S=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let v=x,M=S;v<M;v+=3){let T=a.getX(v),_=a.getX(v+1),b=a.getX(v+2);s=ol(this,m,t,n,l,h,u,T,_,b),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),y=Math.min(a.count,d.start+d.count);for(let g=p,m=y;g<m;g+=3){let x=a.getX(g),S=a.getX(g+1),v=a.getX(g+2);s=ol(this,o,t,n,l,h,u,x,S,v),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,y=f.length;p<y;p++){let g=f[p],m=o[g.materialIndex],x=Math.max(g.start,d.start),S=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let v=x,M=S;v<M;v+=3){let T=v,_=v+1,b=v+2;s=ol(this,m,t,n,l,h,u,T,_,b),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),y=Math.min(c.count,d.start+d.count);for(let g=p,m=y;g<m;g+=3){let x=g,S=g+1,v=g+2;s=ol(this,o,t,n,l,h,u,x,S,v),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function ev(i,t,e,n,s,r,o,a){let c;if(t.side===_n?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===Ni,a),c===null)return null;rl.copy(a),rl.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(rl);return l<e.near||l>e.far?null:{distance:l,point:rl.clone(),object:i}}function ol(i,t,e,n,s,r,o,a,c,l){i.getVertexAttribute("position",a,jc),i.getVertexAttribute("position",c,Qc),i.getVertexAttribute("position",l,tl);let h=ev(i,t,e,n,jc,Qc,tl,C0);if(h){let u=new C;qn.getBarycoord(C0,jc,Qc,tl,u),s&&(i.getVertexAttribute("uv",a,el),i.getVertexAttribute("uv",c,nl),i.getVertexAttribute("uv",l,il),h.uv=new it().addScaledVector(el,u.x).addScaledVector(nl,u.y).addScaledVector(il,u.z)),r&&(i.getVertexAttribute("uv1",a,el),i.getVertexAttribute("uv1",c,nl),i.getVertexAttribute("uv1",l,il),h.uv1=new it().addScaledVector(el,u.x).addScaledVector(nl,u.y).addScaledVector(il,u.z)),o&&(i.getVertexAttribute("normal",a,E0),i.getVertexAttribute("normal",c,w0),i.getVertexAttribute("normal",l,A0),h.normal=new C().addScaledVector(E0,u.x).addScaledVector(w0,u.y).addScaledVector(A0,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new C,materialIndex:0};qn.getNormal(jc,Qc,tl,f.normal),h.face=f,h.barycoord=u}return h}var ya=class extends Wn{constructor(t=null,e=1,n=1,s,r,o,a,c,l=$e,h=$e,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var xa=class extends Ye{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Yr=new Ht,R0=new Ht,al=[],P0=new Re,nv=new Ht,na=new Ge,ia=new gs,ur=class extends Ge{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new xa(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,nv)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Re),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Yr),P0.copy(t.boundingBox).applyMatrix4(Yr),this.boundingBox.union(P0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new gs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Yr),ia.copy(t.boundingSphere).applyMatrix4(Yr),this.boundingSphere.union(ia)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(na.geometry=this.geometry,na.material=this.material,na.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ia.copy(this.boundingSphere),ia.applyMatrix4(n),t.ray.intersectsSphere(ia)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Yr),R0.multiplyMatrices(n,Yr),na.matrixWorld=R0,na.raycast(t,al);for(let o=0,a=al.length;o<a;o++){let c=al[o];c.instanceId=r,c.object=this,e.push(c)}al.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new xa(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ya(new Float32Array(s*this.count),s,this.count,ch,ui));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},lr=new gs,iv=new it(.5,.5),cl=new C,Fs=class{constructor(t=new Hn,e=new Hn,n=new Hn,s=new Hn,r=new Hn,o=new Hn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=_i,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],y=r[9],g=r[10],m=r[11],x=r[12],S=r[13],v=r[14],M=r[15];if(s[0].setComponents(l-o,d-h,m-p,M-x).normalize(),s[1].setComponents(l+o,d+h,m+p,M+x).normalize(),s[2].setComponents(l+a,d+u,m+y,M+S).normalize(),s[3].setComponents(l-a,d-u,m-y,M-S).normalize(),n)s[4].setComponents(c,f,g,v).normalize(),s[5].setComponents(l-c,d-f,m-g,M-v).normalize();else if(s[4].setComponents(l-c,d-f,m-g,M-v).normalize(),e===_i)s[5].setComponents(l+c,d+f,m+g,M+v).normalize();else if(e===eo)s[5].setComponents(c,f,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),lr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),lr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(lr)}intersectsSprite(t){lr.center.set(0,0,0);let e=iv.distanceTo(t.center);return lr.radius=.7071067811865476+e,lr.applyMatrix4(t.matrixWorld),this.intersectsSphere(lr)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(cl.x=s.normal.x>0?t.max.x:t.min.x,cl.y=s.normal.y>0?t.max.y:t.min.y,cl.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(cl)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},I0=new Ht,Nl=class i{constructor(){this.coordinateSystem=_i,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];I0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Fs),n[s].setFromProjectionMatrix(I0,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Fs),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var ro=class extends _s{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Jt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Ul=new C,Fl=new C,L0=new Ht,sa=new ys,ll=new gs,Hf=new C,D0=new C,va=class extends Xn{constructor(t=new nn,e=new ro){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Ul.fromBufferAttribute(e,s-1),Fl.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Ul.distanceTo(Fl);t.setAttribute("lineDistance",new he(n,1))}else Xt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ll.copy(n.boundingSphere),ll.applyMatrix4(s),ll.radius+=r,t.ray.intersectsSphere(ll)===!1)return;L0.copy(s).invert(),sa.copy(t.ray).applyMatrix4(L0);let a=r/s.getMaxScaleOnAxis(),c=a*a,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let y=d,g=p-1;y<g;y+=l){let m=h.getX(y),x=h.getX(y+1),S=hl(this,t,sa,c,m,x,y);S&&e.push(S)}if(this.isLineLoop){let y=h.getX(p-1),g=h.getX(d),m=hl(this,t,sa,c,y,g,p-1);m&&e.push(m)}}else{let d=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let y=d,g=p-1;y<g;y+=l){let m=hl(this,t,sa,c,y,y+1,y);m&&e.push(m)}if(this.isLineLoop){let y=hl(this,t,sa,c,p-1,d,p-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function hl(i,t,e,n,s,r,o){let a=i.geometry.attributes.position;if(Ul.fromBufferAttribute(a,s),Fl.fromBufferAttribute(a,r),e.distanceSqToSegment(Ul,Fl,Hf,D0)>n)return;Hf.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Hf);if(!(l<t.near||l>t.far))return{distance:l,point:D0.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Sa=class extends Wn{constructor(t=[],e=Ss,n,s,r,o,a,c,l,h){super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ma=class extends Wn{constructor(t,e,n,s,r,o,a,c,l){super(t,e,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var xs=class extends Wn{constructor(t,e,n=Ui,s,r,o,a=$e,c=$e,l,h=$i,u=1){if(h!==$i&&h!==ji)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new io(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ba=class extends xs{constructor(t,e=Ui,n=Ss,s,r,o=$e,a=$e,c,l=$i){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Ta=class extends Wn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},yi=class i extends nn{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new he(l,3)),this.setAttribute("normal",new he(h,3)),this.setAttribute("uv",new he(u,2));function p(y,g,m,x,S,v,M,T,_,b,R){let E=v/_,L=M/b,I=v/2,D=M/2,U=T/2,B=_+1,G=b+1,k=0,J=0,X=new C;for(let j=0;j<G;j++){let ct=j*L-D;for(let Tt=0;Tt<B;Tt++){let $t=Tt*E-I;X[y]=$t*x,X[g]=ct*S,X[m]=U,l.push(X.x,X.y,X.z),X[y]=0,X[g]=0,X[m]=T>0?1:-1,h.push(X.x,X.y,X.z),u.push(Tt/_),u.push(1-j/b),k+=1}}for(let j=0;j<b;j++)for(let ct=0;ct<_;ct++){let Tt=f+ct+B*j,$t=f+ct+B*(j+1),Y=f+(ct+1)+B*(j+1),lt=f+(ct+1)+B*j;c.push(Tt,$t,lt),c.push($t,Y,lt),J+=6}a.addGroup(d,J,R),d+=J,f+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},oo=class i extends nn{constructor(t=1,e=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],c=[],l=[],h=e/2,u=Math.PI/2*t,f=e,d=2*u+f,p=n*2+r,y=s+1,g=new C,m=new C;for(let x=0;x<=p;x++){let S=0,v=0,M=0,T=0;if(x<=n){let R=x/n,E=R*Math.PI/2;v=-h-t*Math.cos(E),M=t*Math.sin(E),T=-t*Math.cos(E),S=R*u}else if(x<=n+r){let R=(x-n)/r;v=-h+R*e,M=t,T=0,S=u+R*f}else{let R=(x-n-r)/n,E=R*Math.PI/2;v=h+t*Math.sin(E),M=t*Math.cos(E),T=t*Math.sin(E),S=u+f+R*u}let _=Math.max(0,Math.min(1,S/d)),b=0;x===0?b=-.5/s:x===p&&(b=.5/s);for(let R=0;R<=s;R++){let E=R/s,L=E*Math.PI*2,I=Math.sin(L),D=Math.cos(L);m.x=-M*D,m.y=v,m.z=M*I,a.push(m.x,m.y,m.z),g.set(-M*D,T,M*I),g.normalize(),c.push(g.x,g.y,g.z),l.push(E+b,_)}if(x>0){let R=(x-1)*y;for(let E=0;E<s;E++){let L=R+E,I=R+E+1,D=x*y+E,U=x*y+E+1;o.push(L,I,D),o.push(I,U,D)}}}this.setIndex(o),this.setAttribute("position",new he(a,3)),this.setAttribute("normal",new he(c,3)),this.setAttribute("uv",new he(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Os=class i extends nn{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],l=new C,h=new it;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){let d=n+u/e*s;l.x=t*Math.cos(d),l.y=t*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[f]/t+1)/2,h.y=(o[f+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new he(o,3)),this.setAttribute("normal",new he(a,3)),this.setAttribute("uv",new he(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},vs=class i extends nn{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,y=[],g=n/2,m=0;x(),o===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new he(u,3)),this.setAttribute("normal",new he(f,3)),this.setAttribute("uv",new he(d,2));function x(){let v=new C,M=new C,T=0,_=(e-t)/n;for(let b=0;b<=r;b++){let R=[],E=b/r,L=E*(e-t)+t;for(let I=0;I<=s;I++){let D=I/s,U=D*c+a,B=Math.sin(U),G=Math.cos(U);M.x=L*B,M.y=-E*n+g,M.z=L*G,u.push(M.x,M.y,M.z),v.set(B,_,G).normalize(),f.push(v.x,v.y,v.z),d.push(D,1-E),R.push(p++)}y.push(R)}for(let b=0;b<s;b++)for(let R=0;R<r;R++){let E=y[R][b],L=y[R+1][b],I=y[R+1][b+1],D=y[R][b+1];(t>0||R!==0)&&(h.push(E,L,D),T+=3),(e>0||R!==r-1)&&(h.push(L,I,D),T+=3)}l.addGroup(m,T,0),m+=T}function S(v){let M=p,T=new it,_=new C,b=0,R=v===!0?t:e,E=v===!0?1:-1;for(let I=1;I<=s;I++)u.push(0,g*E,0),f.push(0,E,0),d.push(.5,.5),p++;let L=p;for(let I=0;I<=s;I++){let U=I/s*c+a,B=Math.cos(U),G=Math.sin(U);_.x=R*G,_.y=g*E,_.z=R*B,u.push(_.x,_.y,_.z),f.push(0,E,0),T.x=B*.5+.5,T.y=G*.5*E+.5,d.push(T.x,T.y),p++}for(let I=0;I<s;I++){let D=M+I,U=L+I;v===!0?h.push(U,U+1,D):h.push(U+1,U,D),b+=3}l.addGroup(m,b,v===!0?1:2),m+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ji=class i extends vs{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var li=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Xt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new it:new C);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new C,s=[],r=[],o=[],a=new C,c=new Ht;for(let d=0;d<=t;d++){let p=d/t;s[d]=this.getTangentAt(p,new C)}r[0]=new C,o[0]=new C;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(te(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(a,p))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(te(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],d*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},ao=class extends li{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new it){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,d=l-this.aY;c=f*h-d*u+this.aX,l=f*u+d*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ol=class extends ao{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Dd(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,d=(a-o)/h-(c-o)/(h+u)+(c-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var N0=new C,U0=new C,Gf=new Dd,Wf=new Dd,Xf=new Dd,Bl=class extends li{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new C){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(U0.subVectors(s[0],s[1]).add(s[0]),l=U0);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(N0.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=N0),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(u),d),y=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);y<1e-4&&(y=1),p<1e-4&&(p=y),g<1e-4&&(g=y),Gf.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,p,y,g),Wf.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,p,y,g),Xf.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,p,y,g)}else this.curveType==="catmullrom"&&(Gf.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),Wf.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),Xf.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(Gf.calc(c),Wf.calc(c),Xf.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new C().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function F0(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function sv(i,t){let e=1-i;return e*e*t}function rv(i,t){return 2*(1-i)*i*t}function ov(i,t){return i*i*t}function oa(i,t,e,n){return sv(i,t)+rv(i,e)+ov(i,n)}function av(i,t){let e=1-i;return e*e*e*t}function cv(i,t){let e=1-i;return 3*e*e*i*t}function lv(i,t){return 3*(1-i)*i*i*t}function hv(i,t){return i*i*i*t}function aa(i,t,e,n,s){return av(i,t)+cv(i,e)+lv(i,n)+hv(i,s)}var Ea=class extends li{constructor(t=new it,e=new it,n=new it,s=new it){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new it){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(aa(t,s.x,r.x,o.x,a.x),aa(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},kl=class extends li{constructor(t=new C,e=new C,n=new C,s=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(aa(t,s.x,r.x,o.x,a.x),aa(t,s.y,r.y,o.y,a.y),aa(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},wa=class extends li{constructor(t=new it,e=new it){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new it){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new it){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},zl=class extends li{constructor(t=new C,e=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new C){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new C){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Aa=class extends li{constructor(t=new it,e=new it,n=new it){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new it){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(oa(t,s.x,r.x,o.x),oa(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Vl=class extends li{constructor(t=new C,e=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(oa(t,s.x,r.x,o.x),oa(t,s.y,r.y,o.y),oa(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ca=class extends li{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new it){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(F0(a,c.x,l.x,h.x,u.x),F0(a,c.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new it().fromArray(s))}return this}},jf=Object.freeze({__proto__:null,ArcCurve:Ol,CatmullRomCurve3:Bl,CubicBezierCurve:Ea,CubicBezierCurve3:kl,EllipseCurve:ao,LineCurve:wa,LineCurve3:zl,QuadraticBezierCurve:Aa,QuadraticBezierCurve3:Vl,SplineCurve:Ca}),Hl=class extends li{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new jf[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new jf[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},Ra=class extends Hl{constructor(t){super(),this.type="Path",this.currentPoint=new it,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new wa(this.currentPoint.clone(),new it(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Aa(this.currentPoint.clone(),new it(t,e),new it(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){let a=new Ea(this.currentPoint.clone(),new it(t,e),new it(n,s),new it(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Ca(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){let l=new ao(t,e,n,s,r,o,a,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},co=class extends Ra{constructor(t){super(t),this.uuid=_o(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Ra().fromJSON(s))}return this}};function uv(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Lg(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=gv(i,t,r,e)),i.length>80*e){a=i[0],c=i[1];let h=a,u=c;for(let f=e;f<s;f+=e){let d=i[f],p=i[f+1];d<a&&(a=d),p<c&&(c=p),d>h&&(h=d),p>u&&(u=p)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return Pa(r,o,e,a,c,l,0),o}function Lg(i,t,e,n,s){let r;if(s===Av(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=O0(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=O0(o/n|0,i[o],i[o+1],r);return r&&lo(r,r.next)&&(La(r),r=r.next),r}function fr(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(lo(e,e.next)||en(e.prev,e,e.next)===0)){if(La(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Pa(i,t,e,n,s,r,o){if(!i)return;!o&&r&&Sv(i,n,s,r);let a=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?dv(i,n,s,r):fv(i)){t.push(c.i,i.i,l.i),La(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=pv(fr(i),t),Pa(i,t,e,n,s,r,2)):o===2&&mv(i,t,e,n,s,r):Pa(fr(i),t,e,n,s,r,1);break}}}function fv(i){let t=i.prev,e=i,n=i.next;if(en(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,h=Math.min(s,r,o),u=Math.min(a,c,l),f=Math.max(s,r,o),d=Math.max(a,c,l),p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&ra(s,a,r,c,o,l,p.x,p.y)&&en(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function dv(i,t,e,n){let s=i.prev,r=i,o=i.next;if(en(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,h=s.y,u=r.y,f=o.y,d=Math.min(a,c,l),p=Math.min(h,u,f),y=Math.max(a,c,l),g=Math.max(h,u,f),m=Qf(d,p,t,e,n),x=Qf(y,g,t,e,n),S=i.prevZ,v=i.nextZ;for(;S&&S.z>=m&&v&&v.z<=x;){if(S.x>=d&&S.x<=y&&S.y>=p&&S.y<=g&&S!==s&&S!==o&&ra(a,h,c,u,l,f,S.x,S.y)&&en(S.prev,S,S.next)>=0||(S=S.prevZ,v.x>=d&&v.x<=y&&v.y>=p&&v.y<=g&&v!==s&&v!==o&&ra(a,h,c,u,l,f,v.x,v.y)&&en(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;S&&S.z>=m;){if(S.x>=d&&S.x<=y&&S.y>=p&&S.y<=g&&S!==s&&S!==o&&ra(a,h,c,u,l,f,S.x,S.y)&&en(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;v&&v.z<=x;){if(v.x>=d&&v.x<=y&&v.y>=p&&v.y<=g&&v!==s&&v!==o&&ra(a,h,c,u,l,f,v.x,v.y)&&en(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function pv(i,t){let e=i;do{let n=e.prev,s=e.next.next;!lo(n,s)&&Ng(n,e,e.next,s)&&Ia(n,s)&&Ia(s,n)&&(t.push(n.i,e.i,s.i),La(e),La(e.next),e=i=s),e=e.next}while(e!==i);return fr(e)}function mv(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Tv(o,a)){let c=Ug(o,a);o=fr(o,o.next),c=fr(c,c.next),Pa(o,t,e,n,s,r,0),Pa(c,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function gv(i,t,e,n){let s=[];for(let r=0,o=t.length;r<o;r++){let a=t[r]*n,c=r<o-1?t[r+1]*n:i.length,l=Lg(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(bv(l))}s.sort(_v);for(let r=0;r<s.length;r++)e=yv(s[r],e);return e}function _v(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function yv(i,t){let e=xv(i,t);if(!e)return t;let n=Ug(e,i);return fr(n,n.next),fr(e,e.next)}function xv(i,t){let e=t,n=i.x,s=i.y,r=-1/0,o;if(lo(i,e))return e;do{if(lo(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,o=e.x<e.next.x?e:e.next,u===n))return o}e=e.next}while(e!==t);if(!o)return null;let a=o,c=o.x,l=o.y,h=1/0;e=o;do{if(n>=e.x&&e.x>=c&&n!==e.x&&Dg(s<l?n:r,s,c,l,s<l?r:n,s,e.x,e.y)){let u=Math.abs(s-e.y)/(n-e.x);Ia(e,i)&&(u<h||u===h&&(e.x>o.x||e.x===o.x&&vv(o,e)))&&(o=e,h=u)}e=e.next}while(e!==a);return o}function vv(i,t){return en(i.prev,i,t.prev)<0&&en(t.next,i,i.next)<0}function Sv(i,t,e,n){let s=i;do s.z===0&&(s.z=Qf(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Mv(s)}function Mv(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let l=0;l<e&&(a++,o=o.nextZ,!!o);l++);let c=e;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function Qf(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function bv(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Dg(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function ra(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&Dg(i,t,e,n,s,r,o,a)}function Tv(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Ev(i,t)&&(Ia(i,t)&&Ia(t,i)&&wv(i,t)&&(en(i.prev,i,t.prev)||en(i,t.prev,t))||lo(i,t)&&en(i.prev,i,i.next)>0&&en(t.prev,t,t.next)>0)}function en(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function lo(i,t){return i.x===t.x&&i.y===t.y}function Ng(i,t,e,n){let s=fl(en(i,t,e)),r=fl(en(i,t,n)),o=fl(en(e,n,i)),a=fl(en(e,n,t));return!!(s!==r&&o!==a||s===0&&ul(i,e,t)||r===0&&ul(i,n,t)||o===0&&ul(e,i,n)||a===0&&ul(e,t,n))}function ul(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function fl(i){return i>0?1:i<0?-1:0}function Ev(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Ng(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Ia(i,t){return en(i.prev,i,i.next)<0?en(i,t,i.next)>=0&&en(i,i.prev,t)>=0:en(i,t,i.prev)<0||en(i,i.next,t)<0}function wv(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Ug(i,t){let e=td(i.i,i.x,i.y),n=td(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function O0(i,t,e,n){let s=td(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function La(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function td(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Av(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var ed=class{static triangulate(t,e,n=2){return uv(t,e,n)}},hr=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];B0(t),k0(n,t);let o=t.length;e.forEach(B0);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,k0(n,e[c]);let a=ed.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function B0(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function k0(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Da=class i extends nn{constructor(t=new co([new it(.5,.5),new it(-.5,.5),new it(-.5,-.5),new it(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){let l=t[a];o(l)}this.setAttribute("position",new he(s,3)),this.setAttribute("uv",new he(r,2)),this.computeVertexNormals();function o(a){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,y=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,x=e.UVGenerator!==void 0?e.UVGenerator:Cv,S,v=!1,M,T,_,b;if(m){S=m.getSpacedPoints(h),v=!0,f=!1;let Q=m.isCatmullRomCurve3?m.closed:!1;M=m.computeFrenetFrames(h,Q),T=new C,_=new C,b=new C}f||(g=0,d=0,p=0,y=0);let R=a.extractPoints(l),E=R.shape,L=R.holes;!hr.isClockWise(E)&&(E=E.reverse());for(let Q=0,dt=L.length;Q<dt;Q++){let at=L[Q];hr.isClockWise(at)&&(L[Q]=at.reverse())}function D(Q){let at=10000000000000001e-36,At=Q[0];for(let yt=1;yt<=Q.length;yt++){let ee=yt%Q.length,Ut=Q[ee],ae=Ut.x-At.x,fe=Ut.y-At.y,ve=ae*ae+fe*fe,O=Math.max(Math.abs(Ut.x),Math.abs(Ut.y),Math.abs(At.x),Math.abs(At.y)),fn=at*O*O;if(ve<=fn){Q.splice(ee,1),yt--;continue}At=Ut}}D(E),L.forEach(D);let U=L.length,B=E;for(let Q=0;Q<U;Q++){let dt=L[Q];E=E.concat(dt)}function G(Q,dt,at){return dt||Wt("ExtrudeGeometry: vec does not exist"),Q.clone().addScaledVector(dt,at)}let k=E.length;function J(Q,dt,at){let At,yt,ee,Ut=Q.x-dt.x,ae=Q.y-dt.y,fe=at.x-Q.x,ve=at.y-Q.y,O=Ut*Ut+ae*ae,fn=Ut*ve-ae*fe;if(Math.abs(fn)>Number.EPSILON){let ce=Math.sqrt(O),Fe=Math.sqrt(fe*fe+ve*ve),ht=dt.x-ae/ce,rn=dt.y+Ut/ce,Gt=at.x-ve/Fe,jt=at.y+fe/Fe,P=((Gt-ht)*ve-(jt-rn)*fe)/(Ut*ve-ae*fe);At=ht+Ut*P-Q.x,yt=rn+ae*P-Q.y;let w=At*At+yt*yt;if(w<=2)return new it(At,yt);ee=Math.sqrt(w/2)}else{let ce=!1;Ut>Number.EPSILON?fe>Number.EPSILON&&(ce=!0):Ut<-Number.EPSILON?fe<-Number.EPSILON&&(ce=!0):Math.sign(ae)===Math.sign(ve)&&(ce=!0),ce?(At=-ae,yt=Ut,ee=Math.sqrt(O)):(At=Ut,yt=ae,ee=Math.sqrt(O/2))}return new it(At/ee,yt/ee)}let X=[];for(let Q=0,dt=B.length,at=dt-1,At=Q+1;Q<dt;Q++,at++,At++)at===dt&&(at=0),At===dt&&(At=0),X[Q]=J(B[Q],B[at],B[At]);let j=[],ct,Tt=X.concat();for(let Q=0,dt=U;Q<dt;Q++){let at=L[Q];ct=[];for(let At=0,yt=at.length,ee=yt-1,Ut=At+1;At<yt;At++,ee++,Ut++)ee===yt&&(ee=0),Ut===yt&&(Ut=0),ct[At]=J(at[At],at[ee],at[Ut]);j.push(ct),Tt=Tt.concat(ct)}let $t;if(g===0)$t=hr.triangulateShape(B,L);else{let Q=[],dt=[];for(let at=0;at<g;at++){let At=at/g,yt=d*Math.cos(At*Math.PI/2),ee=p*Math.sin(At*Math.PI/2)+y;for(let Ut=0,ae=B.length;Ut<ae;Ut++){let fe=G(B[Ut],X[Ut],ee);Ot(fe.x,fe.y,-yt),At===0&&Q.push(fe)}for(let Ut=0,ae=U;Ut<ae;Ut++){let fe=L[Ut];ct=j[Ut];let ve=[];for(let O=0,fn=fe.length;O<fn;O++){let ce=G(fe[O],ct[O],ee);Ot(ce.x,ce.y,-yt),At===0&&ve.push(ce)}At===0&&dt.push(ve)}}$t=hr.triangulateShape(Q,dt)}let Y=$t.length,lt=p+y;for(let Q=0;Q<k;Q++){let dt=f?G(E[Q],Tt[Q],lt):E[Q];v?(_.copy(M.normals[0]).multiplyScalar(dt.x),T.copy(M.binormals[0]).multiplyScalar(dt.y),b.copy(S[0]).add(_).add(T),Ot(b.x,b.y,b.z)):Ot(dt.x,dt.y,0)}for(let Q=1;Q<=h;Q++)for(let dt=0;dt<k;dt++){let at=f?G(E[dt],Tt[dt],lt):E[dt];v?(_.copy(M.normals[Q]).multiplyScalar(at.x),T.copy(M.binormals[Q]).multiplyScalar(at.y),b.copy(S[Q]).add(_).add(T),Ot(b.x,b.y,b.z)):Ot(at.x,at.y,u/h*Q)}for(let Q=g-1;Q>=0;Q--){let dt=Q/g,at=d*Math.cos(dt*Math.PI/2),At=p*Math.sin(dt*Math.PI/2)+y;for(let yt=0,ee=B.length;yt<ee;yt++){let Ut=G(B[yt],X[yt],At);Ot(Ut.x,Ut.y,u+at)}for(let yt=0,ee=L.length;yt<ee;yt++){let Ut=L[yt];ct=j[yt];for(let ae=0,fe=Ut.length;ae<fe;ae++){let ve=G(Ut[ae],ct[ae],At);v?Ot(ve.x,ve.y+S[h-1].y,S[h-1].x+at):Ot(ve.x,ve.y,u+at)}}}wt(),Ft();function wt(){let Q=s.length/3;if(f){let dt=0,at=k*dt;for(let At=0;At<Y;At++){let yt=$t[At];Ue(yt[2]+at,yt[1]+at,yt[0]+at)}dt=h+g*2,at=k*dt;for(let At=0;At<Y;At++){let yt=$t[At];Ue(yt[0]+at,yt[1]+at,yt[2]+at)}}else{for(let dt=0;dt<Y;dt++){let at=$t[dt];Ue(at[2],at[1],at[0])}for(let dt=0;dt<Y;dt++){let at=$t[dt];Ue(at[0]+k*h,at[1]+k*h,at[2]+k*h)}}n.addGroup(Q,s.length/3-Q,0)}function Ft(){let Q=s.length/3,dt=0;xt(B,dt),dt+=B.length;for(let at=0,At=L.length;at<At;at++){let yt=L[at];xt(yt,dt),dt+=yt.length}n.addGroup(Q,s.length/3-Q,1)}function xt(Q,dt){let at=Q.length;for(;--at>=0;){let At=at,yt=at-1;yt<0&&(yt=Q.length-1);for(let ee=0,Ut=h+g*2;ee<Ut;ee++){let ae=k*ee,fe=k*(ee+1),ve=dt+At+ae,O=dt+yt+ae,fn=dt+yt+fe,ce=dt+At+fe;zt(ve,O,fn,ce)}}}function Ot(Q,dt,at){c.push(Q),c.push(dt),c.push(at)}function Ue(Q,dt,at){ne(Q),ne(dt),ne(at);let At=s.length/3,yt=x.generateTopUV(n,s,At-3,At-2,At-1);ge(yt[0]),ge(yt[1]),ge(yt[2])}function zt(Q,dt,at,At){ne(Q),ne(dt),ne(At),ne(dt),ne(at),ne(At);let yt=s.length/3,ee=x.generateSideWallUV(n,s,yt-6,yt-3,yt-2,yt-1);ge(ee[0]),ge(ee[1]),ge(ee[3]),ge(ee[1]),ge(ee[2]),ge(ee[3])}function ne(Q){s.push(c[Q*3+0]),s.push(c[Q*3+1]),s.push(c[Q*3+2])}function ge(Q){r.push(Q.x),r.push(Q.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Rv(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,o=t.shapes.length;r<o;r++){let a=e[t.shapes[r]];n.push(a)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new jf[s.type]().fromJSON(s)),new i(n,t.options)}},Cv={generateTopUV:function(i,t,e,n,s){let r=t[e*3],o=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],h=t[s*3+1];return[new it(r,o),new it(a,c),new it(l,h)]},generateSideWallUV:function(i,t,e,n,s,r){let o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],u=t[n*3+2],f=t[s*3],d=t[s*3+1],p=t[s*3+2],y=t[r*3],g=t[r*3+1],m=t[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new it(o,1-c),new it(l,1-u),new it(f,1-p),new it(y,1-m)]:[new it(a,1-c),new it(h,1-u),new it(d,1-p),new it(g,1-m)]}};function Rv(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Na=class i extends nn{constructor(t=[new it(0,-.5),new it(.5,0),new it(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=te(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],h=1/e,u=new C,f=new it,d=new C,p=new C,y=new C,g=0,m=0;for(let x=0;x<=t.length-1;x++)switch(x){case 0:g=t[x+1].x-t[x].x,m=t[x+1].y-t[x].y,d.x=m*1,d.y=-g,d.z=m*0,y.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:y.normalize(),c.push(y.x,y.y,y.z);break;default:g=t[x+1].x-t[x].x,m=t[x+1].y-t[x].y,d.x=m*1,d.y=-g,d.z=m*0,p.copy(d),d.x+=y.x,d.y+=y.y,d.z+=y.z,d.normalize(),c.push(d.x,d.y,d.z),y.copy(p)}for(let x=0;x<=e;x++){let S=n+x*h*s,v=Math.sin(S),M=Math.cos(S);for(let T=0;T<=t.length-1;T++){u.x=t[T].x*v,u.y=t[T].y,u.z=t[T].x*M,o.push(u.x,u.y,u.z),f.x=x/e,f.y=T/(t.length-1),a.push(f.x,f.y);let _=c[3*T+0]*v,b=c[3*T+1],R=c[3*T+0]*M;l.push(_,b,R)}}for(let x=0;x<e;x++)for(let S=0;S<t.length-1;S++){let v=S+x*t.length,M=v,T=v+t.length,_=v+t.length+1,b=v+1;r.push(M,T,b),r.push(_,b,T)}this.setIndex(r),this.setAttribute("position",new he(o,3)),this.setAttribute("uv",new he(a,2)),this.setAttribute("normal",new he(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var Di=class i extends nn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=t/a,f=e/c,d=[],p=[],y=[],g=[];for(let m=0;m<h;m++){let x=m*f-o;for(let S=0;S<l;S++){let v=S*u-r;p.push(v,-x,0),y.push(0,0,1),g.push(S/a),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let x=0;x<a;x++){let S=x+l*m,v=x+l*(m+1),M=x+1+l*(m+1),T=x+1+l*m;d.push(S,v,T),d.push(v,M,T)}this.setIndex(d),this.setAttribute("position",new he(p,3)),this.setAttribute("normal",new he(y,3)),this.setAttribute("uv",new he(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Ua=class i extends nn{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],c=[],l=[],h=[],u=t,f=(e-t)/s,d=new C,p=new it;for(let y=0;y<=s;y++){for(let g=0;g<=n;g++){let m=r+g/n*o;d.x=u*Math.cos(m),d.y=u*Math.sin(m),c.push(d.x,d.y,d.z),l.push(0,0,1),p.x=(d.x/e+1)/2,p.y=(d.y/e+1)/2,h.push(p.x,p.y)}u+=f}for(let y=0;y<s;y++){let g=y*(n+1);for(let m=0;m<n;m++){let x=m+g,S=x,v=x+n+1,M=x+n+2,T=x+1;a.push(S,v,T),a.push(v,M,T)}}this.setIndex(a),this.setAttribute("position",new he(c,3)),this.setAttribute("normal",new he(l,3)),this.setAttribute("uv",new he(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Ki=class i extends nn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new C,f=new C,d=[],p=[],y=[],g=[];for(let m=0;m<=n;m++){let x=[],S=m/n,v=o+S*a,M=t*Math.cos(v),T=Math.sqrt(t*t-M*M),_=0;m===0&&o===0?_=.5/e:m===n&&c===Math.PI&&(_=-.5/e);for(let b=0;b<=e;b++){let R=b/e,E=s+R*r;u.x=-T*Math.cos(E),u.y=M,u.z=T*Math.sin(E),p.push(u.x,u.y,u.z),f.copy(u).normalize(),y.push(f.x,f.y,f.z),g.push(R+_,1-S),x.push(l++)}h.push(x)}for(let m=0;m<n;m++)for(let x=0;x<e;x++){let S=h[m][x+1],v=h[m][x],M=h[m+1][x],T=h[m+1][x+1];(m!==0||o>0)&&d.push(S,v,T),(m!==n-1||c<Math.PI)&&d.push(v,M,T)}this.setIndex(d),this.setAttribute("position",new he(p,3)),this.setAttribute("normal",new he(y,3)),this.setAttribute("uv",new he(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var ho=class i extends nn{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],u=[],f=new C,d=new C,p=new C;for(let y=0;y<=n;y++){let g=o+y/n*a;for(let m=0;m<=s;m++){let x=m/s*r;d.x=(t+e*Math.cos(g))*Math.cos(x),d.y=(t+e*Math.cos(g))*Math.sin(x),d.z=e*Math.sin(g),l.push(d.x,d.y,d.z),f.x=t*Math.cos(x),f.y=t*Math.sin(x),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(m/s),u.push(y/n)}}for(let y=1;y<=n;y++)for(let g=1;g<=s;g++){let m=(s+1)*y+g-1,x=(s+1)*(y-1)+g-1,S=(s+1)*(y-1)+g,v=(s+1)*y+g;c.push(m,x,v),c.push(x,S,v)}this.setIndex(c),this.setAttribute("position",new he(l,3)),this.setAttribute("normal",new he(h,3)),this.setAttribute("uv",new he(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function yr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(z0(s))s.isRenderTargetTexture?(Xt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(z0(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Un(i){let t={};for(let e=0;e<i.length;e++){let n=yr(i[e]);for(let s in n)t[s]=n[s]}return t}function z0(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Pv(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Nd(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:pe.workingColorSpace}var Fg={clone:yr,merge:Un},Iv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Lv=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,xi=class extends _s{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Iv,this.fragmentShader=Lv,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=yr(t.uniforms),this.uniformsGroups=Pv(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Jt().setHex(s.value);break;case"v2":this.uniforms[n].value=new it().fromArray(s.value);break;case"v3":this.uniforms[n].value=new C().fromArray(s.value);break;case"v4":this.uniforms[n].value=new He().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Qt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Ht().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Gl=class extends xi{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var jn=class extends _s{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Jt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Jt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Hh,this.normalScale=new it(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Li,this.combine=ih,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Wl=class extends _s{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=yg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Xl=class extends _s{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function $r(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function dl(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Bs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ql=class extends Bs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Zf,endingEnd:Zf}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Jf:r=t,a=2*e-n;break;case Kf:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Jf:o=t,c=2*n-e;break;case Kf:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),y=p*p,g=y*p,m=-f*g+2*f*y-f*p,x=(1+f)*g+(-1.5-2*f)*y+(-.5+f)*p+1,S=(-1-d)*g+(1.5+d)*y+.5*p,v=d*g-d*y;for(let M=0;M!==a;++M)r[M]=m*o[h+M]+x*o[l+M]+S*o[c+M]+v*o[u+M];return r}},Yl=class extends Bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(s-e),u=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*u+o[c+f]*h;return r}},$l=class extends Bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Zl=class extends Bs{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-e)/(s-e),y=1-p;for(let g=0;g!==a;++g)r[g]=o[l+g]*y+o[c+g]*p;return r}let f=a*2,d=t-1;for(let p=0;p!==a;++p){let y=o[l+p],g=o[c+p],m=d*f+p*2,x=u[m],S=u[m+1],v=t*f+p*2,M=h[v],T=h[v+1],_=Nv(n,e,x,M,s);r[p]=Og(_,y,S,T,g)}return r}};function Og(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Dv(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Nv(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=Og(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let c=Dv(r,t,e,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var hi=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=$r(e,this.TimeBufferType),this.values=$r(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:$r(t.times,Array),values:$r(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),dl(t.settings)&&(n.settings={inTangents:$r(t.settings.inTangents,Array),outTangents:$r(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new $l(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Yl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ql(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Zl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case ca:e=this.InterpolantFactoryMethodDiscrete;break;case Rl:e=this.InterpolantFactoryMethodLinear;break;case yl:e=this.InterpolantFactoryMethodSmooth;break;case $f:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Xt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ca;case this.InterpolantFactoryMethodLinear:return Rl;case this.InterpolantFactoryMethodSmooth:return yl;case this.InterpolantFactoryMethodBezier:return $f}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;dl(this.settings)&&(V0(this.settings.inTangents,t),V0(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;dl(this.settings)&&(H0(this.settings.inTangents,t),H0(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Wt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Wt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){Wt("KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){Wt("KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&Nx(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){Wt("KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===yl,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)c=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let y=e[u+p];if(y!==e[f+p]||y!==e[d+p]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,dl(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function V0(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function H0(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}hi.prototype.ValueTypeName="";hi.prototype.TimeBufferType=Float32Array;hi.prototype.ValueBufferType=Float32Array;hi.prototype.DefaultInterpolation=Rl;var ks=class extends hi{constructor(t,e,n){super(t,e,n)}};ks.prototype.ValueTypeName="bool";ks.prototype.ValueBufferType=Array;ks.prototype.DefaultInterpolation=ca;ks.prototype.InterpolantFactoryMethodLinear=void 0;ks.prototype.InterpolantFactoryMethodSmooth=void 0;var Jl=class extends hi{constructor(t,e,n,s){super(t,e,n,s)}};Jl.prototype.ValueTypeName="color";var Kl=class extends hi{constructor(t,e,n,s){super(t,e,n,s)}};Kl.prototype.ValueTypeName="number";var jl=class extends Bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)ai.slerpFlat(r,0,o,l-a,o,l,c);return r}},Fa=class extends hi{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new jl(this.times,this.values,this.getValueSize(),t)}};Fa.prototype.ValueTypeName="quaternion";Fa.prototype.InterpolantFactoryMethodSmooth=void 0;var zs=class extends hi{constructor(t,e,n){super(t,e,n)}};zs.prototype.ValueTypeName="string";zs.prototype.ValueBufferType=Array;zs.prototype.DefaultInterpolation=ca;zs.prototype.InterpolantFactoryMethodLinear=void 0;zs.prototype.InterpolantFactoryMethodSmooth=void 0;var Ql=class extends hi{constructor(t,e,n,s){super(t,e,n,s)}};Ql.prototype.ValueTypeName="vector";var th=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],p=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Bg=new th,eh=class{constructor(t){this.manager=t!==void 0?t:Bg,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};eh.DEFAULT_MATERIAL_NAME="__DEFAULT";var uo=class extends Xn{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Jt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Oa=class extends uo{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Xn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Jt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},qf=new Ht,G0=new C,W0=new C,Ba=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new it(512,512),this.mapType=Qn,this.map=null,this.mapPass=null,this.matrix=new Ht,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fs,this._frameExtents=new it(1,1),this._viewportCount=1,this._viewports=[new He(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;G0.setFromMatrixPosition(t.matrixWorld),e.position.copy(G0),W0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(W0),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){qf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(qf,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===eo||t.reversedDepth?e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),e.multiply(qf)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},pl=new C,ml=new ai,Xi=new C,ka=class extends Xn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ht,this.projectionMatrix=new Ht,this.projectionMatrixInverse=new Ht,this.coordinateSystem=_i,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(pl,ml,Xi),Xi.x===1&&Xi.y===1&&Xi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(pl,ml,Xi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(pl,ml,Xi),Xi.x===1&&Xi.y===1&&Xi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(pl,ml,Xi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Us=new C,X0=new it,q0=new it,Nn=class extends ka{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Pl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(xf*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Pl*2*Math.atan(Math.tan(xf*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Us.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Us.x,Us.y).multiplyScalar(-t/Us.z),Us.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Us.x,Us.y).multiplyScalar(-t/Us.z)}getViewSize(t,e){return this.getViewBounds(t,X0,q0),e.subVectors(q0,X0)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(xf*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var nd=class extends Ba{constructor(){super(new Nn(90,1,.5,500)),this.isPointLightShadow=!0}},za=class extends uo{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new nd}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Va=class extends ka{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},id=class extends Ba{constructor(){super(new Va(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ha=class extends uo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Xn.DEFAULT_UP),this.updateMatrix(),this.target=new Xn,this.shadow=new id}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Zr=-90,Jr=1,fo=class extends Xn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Nn(Zr,Jr,t,e);s.layers=this.layers,this.add(s);let r=new Nn(Zr,Jr,t,e);r.layers=this.layers,this.add(r);let o=new Nn(Zr,Jr,t,e);o.layers=this.layers,this.add(o);let a=new Nn(Zr,Jr,t,e);a.layers=this.layers,this.add(a);let c=new Nn(Zr,Jr,t,e);c.layers=this.layers,this.add(c);let l=new Nn(Zr,Jr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===_i)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===eo)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=y,t.setRenderTarget(n,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},nh=class extends Nn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Ud="\\[\\]\\.:\\/",Uv=new RegExp("["+Ud+"]","g"),Fd="[^"+Ud+"]",Fv="[^"+Ud.replace("\\.","")+"]",Ov=/((?:WC+[\/:])*)/.source.replace("WC",Fd),Bv=/(WCOD+)?/.source.replace("WCOD",Fv),kv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Fd),zv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Fd),Vv=new RegExp("^"+Ov+Bv+kv+zv+"$"),Hv=["material","materials","bones","map"],gl=["__proto__","constructor","prototype"],sd=class{constructor(t,e,n){let s=n||qe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},qe=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Uv,"")}static parseTrackName(t){let e=Vv.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Hv.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Xt("PropertyBinding: No target node found for track: "+this.path+".");return}if(gl.includes(n)||gl.includes(e.objectIndex)||gl.includes(s)||gl.includes(r)){Wt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){Wt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Wt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Wt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Wt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Wt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Wt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){Wt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;Wt("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Wt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Wt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){Wt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};qe.Composite=sd;qe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};qe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};qe.prototype.GetterByBindingType=[qe.prototype._getValue_direct,qe.prototype._getValue_array,qe.prototype._getValue_arrayElement,qe.prototype._getValue_toArray];qe.prototype.SetterByBindingTypeAndVersioning=[[qe.prototype._setValue_direct,qe.prototype._setValue_direct_setNeedsUpdate,qe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[qe.prototype._setValue_array,qe.prototype._setValue_array_setNeedsUpdate,qe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[qe.prototype._setValue_arrayElement,qe.prototype._setValue_arrayElement_setNeedsUpdate,qe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[qe.prototype._setValue_fromArray,qe.prototype._setValue_fromArray_setNeedsUpdate,qe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var hw=new Float32Array(1);var rd=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};var Y0=new C,_l=new C,Kr=new C,jr=new C,Yf=new C,Gv=new C,Wv=new C,Yn=class{constructor(t=new C,e=new C){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){Y0.subVectors(t,this.start),_l.subVectors(this.end,this.start);let n=_l.dot(_l);if(n===0)return 0;let r=_l.dot(Y0)/n;return e&&(r=te(r,0,1)),r}closestPointToPoint(t,e,n){let s=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(s).add(this.start)}distanceSqToLine3(t,e=Gv,n=Wv){let s=10000000000000001e-32,r,o,a=this.start,c=t.start,l=this.end,h=t.end;Kr.subVectors(l,a),jr.subVectors(h,c),Yf.subVectors(a,c);let u=Kr.dot(Kr),f=jr.dot(jr),d=jr.dot(Yf);if(u<=s&&f<=s)return e.copy(a),n.copy(c),e.distanceToSquared(n);if(u<=s)r=0,o=d/f,o=te(o,0,1);else{let p=Kr.dot(Yf);if(f<=s)o=0,r=te(-p/u,0,1);else{let y=Kr.dot(jr),g=u*f-y*y;g!==0?r=te((y*d-p*f)/g,0,1):r=0,o=(y*r+d)/f,o<0?(o=0,r=te(-p/u,0,1)):o>1&&(o=1,r=te((y-p)/u,0,1))}}return e.copy(a).addScaledVector(Kr,r),n.copy(c).addScaledVector(jr,o),e.distanceToSquared(n)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function Od(i,t,e,n){let s=Xv(n);switch(e){case Ed:return i*t;case ch:return i*t/s.components*s.byteLength;case lh:return i*t/s.components*s.byteLength;case Hs:return i*t*2/s.components*s.byteLength;case hh:return i*t*2/s.components*s.byteLength;case wd:return i*t*3/s.components*s.byteLength;case Oi:return i*t*4/s.components*s.byteLength;case uh:return i*t*4/s.components*s.byteLength;case Xa:case qa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ya:case $a:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case dh:case mh:return Math.max(i,16)*Math.max(t,8)/4;case fh:case ph:return Math.max(i,8)*Math.max(t,8)/2;case gh:case _h:case xh:case vh:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case yh:case Za:case Sh:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Mh:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case bh:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Th:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Eh:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case wh:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Ah:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Ch:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Rh:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Ph:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ih:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Lh:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Dh:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Nh:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Uh:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Fh:case Oh:case Bh:return Math.ceil(i/4)*Math.ceil(t/4)*16;case kh:case zh:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Ja:case Vh:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Xv(i){switch(i){case Qn:case Sd:return{byteLength:1,components:1};case go:case Md:case Fi:return{byteLength:2,components:1};case oh:case ah:return{byteLength:2,components:4};case Ui:case rh:case ui:return{byteLength:4,components:1};case bd:case Td:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Xt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function o_(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function qv(i){let t=new WeakMap;function e(c,l){let h=c.array,u=c.usage,f=h.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,h,u),c.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=i.HALF_FLOAT;else if(h instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:f}}function n(c,l,h){let u=l.array,f=l.updateRanges;if(i.bindBuffer(h,c),f.length===0)i.bufferSubData(h,0,u);else{f.sort(s);let d=0;for(let p=1;p<f.length;p++){let y=f[d],g=f[p];g.start<=y.start+y.count+1?y.count=Math.max(y.count,g.start+g.count-y.start):(++d,f[d]=g)}f.length=d+1;for(let p=0,y=f.length;p<y;p++){let g=f[p];i.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),t.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=t.get(c);l&&(i.deleteBuffer(l.buffer),t.delete(c))}function a(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let u=t.get(c);(!u||u.version<c.version)&&t.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let h=t.get(c);if(h===void 0)t.set(c,e(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,c,l),h.version=c.version}}return{get:r,remove:o,update:a}}var Yv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,$v=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Zv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Jv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Kv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,jv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Qv=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,tS=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,eS=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,nS=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,iS=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sS=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rS=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,oS=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,aS=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,cS=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,lS=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hS=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,uS=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,fS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,dS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,pS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,mS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,gS=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,_S=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,yS=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,xS=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,vS=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,SS=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,MS="gl_FragColor = linearToOutputTexel( gl_FragColor );",bS=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,TS=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,ES=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,wS=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,AS=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,CS=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,RS=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,PS=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,IS=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,LS=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,DS=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,NS=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,US=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,FS=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,OS=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,BS=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,kS=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,zS=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,VS=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,HS=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,GS=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,WS=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,XS=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,qS=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,YS=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,$S=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,ZS=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,JS=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,KS=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jS=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,QS=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tM=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,eM=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,nM=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,iM=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sM=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rM=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,oM=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,aM=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,cM=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,lM=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hM=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,uM=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,fM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,dM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pM=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,mM=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,gM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_M=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,yM=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,vM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,SM=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,MM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,TM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,EM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,wM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,AM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,CM=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,RM=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,PM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,IM=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,LM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,DM=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,NM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,UM=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,FM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,OM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,BM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,kM=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,zM=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,VM=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,HM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,GM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,WM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,XM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,qM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,YM=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$M=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ZM=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,JM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,KM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,QM=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,tb=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,eb=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,nb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ib=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sb=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,rb=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ob=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ab=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cb=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lb=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hb=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ub=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fb=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,db=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,pb=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mb=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gb=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,_b=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yb=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,xb=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vb=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Sb=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Mb=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bb=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Tb=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Eb=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,oe={alphahash_fragment:Yv,alphahash_pars_fragment:$v,alphamap_fragment:Zv,alphamap_pars_fragment:Jv,alphatest_fragment:Kv,alphatest_pars_fragment:jv,aomap_fragment:Qv,aomap_pars_fragment:tS,batching_pars_vertex:eS,batching_vertex:nS,begin_vertex:iS,beginnormal_vertex:sS,bsdfs:rS,iridescence_fragment:oS,bumpmap_pars_fragment:aS,clipping_planes_fragment:cS,clipping_planes_pars_fragment:lS,clipping_planes_pars_vertex:hS,clipping_planes_vertex:uS,color_fragment:fS,color_pars_fragment:dS,color_pars_vertex:pS,color_vertex:mS,common:gS,defaultnormal_vertex:_S,displacementmap_pars_vertex:yS,displacementmap_vertex:xS,emissivemap_fragment:vS,emissivemap_pars_fragment:SS,colorspace_fragment:MS,colorspace_pars_fragment:bS,envmap_fragment:TS,envmap_common_pars_fragment:ES,envmap_pars_fragment:wS,envmap_pars_vertex:AS,envmap_physical_pars_fragment:BS,envmap_vertex:CS,fog_vertex:RS,fog_pars_vertex:PS,fog_fragment:IS,fog_pars_fragment:LS,gradientmap_pars_fragment:DS,lightmap_pars_fragment:NS,lights_lambert_fragment:US,lights_lambert_pars_fragment:FS,lights_pars_begin:OS,lights_toon_fragment:kS,lights_toon_pars_fragment:zS,lights_phong_fragment:VS,lights_phong_pars_fragment:HS,lights_physical_fragment:GS,lights_physical_pars_fragment:WS,lights_fragment_begin:XS,lights_fragment_maps:qS,lights_fragment_end:YS,lightprobes_pars_fragment:$S,logdepthbuf_fragment:ZS,logdepthbuf_pars_fragment:JS,logdepthbuf_pars_vertex:KS,logdepthbuf_vertex:jS,map_fragment:QS,map_pars_fragment:tM,map_particle_fragment:eM,map_particle_pars_fragment:nM,metalnessmap_fragment:iM,metalnessmap_pars_fragment:sM,morphinstance_vertex:rM,morphcolor_vertex:oM,morphnormal_vertex:aM,morphtarget_pars_vertex:cM,morphtarget_vertex:lM,normal_fragment_begin:hM,normal_fragment_maps:uM,normal_pars_fragment:fM,normal_pars_vertex:dM,normal_vertex:pM,normalmap_pars_fragment:mM,clearcoat_normal_fragment_begin:gM,clearcoat_normal_fragment_maps:_M,clearcoat_pars_fragment:yM,iridescence_pars_fragment:xM,opaque_fragment:vM,packing:SM,premultiplied_alpha_fragment:MM,project_vertex:bM,dithering_fragment:TM,dithering_pars_fragment:EM,roughnessmap_fragment:wM,roughnessmap_pars_fragment:AM,shadowmap_pars_fragment:CM,shadowmap_pars_vertex:RM,shadowmap_vertex:PM,shadowmask_pars_fragment:IM,skinbase_vertex:LM,skinning_pars_vertex:DM,skinning_vertex:NM,skinnormal_vertex:UM,specularmap_fragment:FM,specularmap_pars_fragment:OM,tonemapping_fragment:BM,tonemapping_pars_fragment:kM,transmission_fragment:zM,transmission_pars_fragment:VM,uv_pars_fragment:HM,uv_pars_vertex:GM,uv_vertex:WM,worldpos_vertex:XM,background_vert:qM,background_frag:YM,backgroundCube_vert:$M,backgroundCube_frag:ZM,cube_vert:JM,cube_frag:KM,depth_vert:jM,depth_frag:QM,distance_vert:tb,distance_frag:eb,equirect_vert:nb,equirect_frag:ib,linedashed_vert:sb,linedashed_frag:rb,meshbasic_vert:ob,meshbasic_frag:ab,meshlambert_vert:cb,meshlambert_frag:lb,meshmatcap_vert:hb,meshmatcap_frag:ub,meshnormal_vert:fb,meshnormal_frag:db,meshphong_vert:pb,meshphong_frag:mb,meshphysical_vert:gb,meshphysical_frag:_b,meshtoon_vert:yb,meshtoon_frag:xb,points_vert:vb,points_frag:Sb,shadow_vert:Mb,shadow_frag:bb,sprite_vert:Tb,sprite_frag:Eb},Qa=class extends ci{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Sa(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new yi(5,5,5),r=new xi({name:"CubemapFromEquirect",uniforms:yr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:_n,blending:pr});r.uniforms.tEquirect.value=e;let o=new Ge(s,r),a=e.minFilter;return e.minFilter===gr&&(e.minFilter=Gn),new fo(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},Yh=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new fo(1,10,null),this._boxMesh=new Ge(new yi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Ss||t.mapping===Vs?(this._cubemapMaterial===null&&(this._cubemapMaterial=zg(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=kg(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=zg(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=kg(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function $h(i,t,e){return new Qa(i,{minFilter:gr,generateMipmaps:t,type:Fi,colorSpace:la,depthBuffer:e})}function xo(i,t,e){return new xi({name:i,uniforms:t,vertexShader:oe.cube_vert,fragmentShader:e,side:_n,blending:pr,depthTest:!1,depthWrite:!1})}function kg(i){return xo(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function zg(i){return xo(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var wb=256,Vg=256,Ab=512,zd=class{constructor(t){this._cubeMapGenerator=new Yh(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(Wh(6/r),16),wb),a=Math.min(2*o,Vg),c=2/a,l=2/o,h=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=$h(o,!1,!1),n.texture.minFilter=Gn);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Cb());let f=this._blurMaterial.uniforms;return f.envMap.value=u.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(u.width/a),f.sourceSize.value=a,f.radius.value=o>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Ss||t.mapping===Vs?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Wh(s),Vg),Ab);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=$h(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Cb(){return xo("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var bt={common:{diffuse:{value:new Jt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qt}},envmap:{envMap:{value:null},envMapRotation:{value:new Qt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qt},normalScale:{value:new it(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Jt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Jt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0},uvTransform:{value:new Qt}},sprite:{diffuse:{value:new Jt(16777215)},opacity:{value:1},center:{value:new it(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qt},alphaMap:{value:null},alphaMapTransform:{value:new Qt},alphaTest:{value:0}}},ts={basic:{uniforms:Un([bt.common,bt.specularmap,bt.envmap,bt.aomap,bt.lightmap,bt.fog]),vertexShader:oe.meshbasic_vert,fragmentShader:oe.meshbasic_frag},lambert:{uniforms:Un([bt.common,bt.specularmap,bt.envmap,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.fog,bt.lights,{emissive:{value:new Jt(0)},envMapIntensity:{value:1}}]),vertexShader:oe.meshlambert_vert,fragmentShader:oe.meshlambert_frag},phong:{uniforms:Un([bt.common,bt.specularmap,bt.envmap,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.fog,bt.lights,{emissive:{value:new Jt(0)},specular:{value:new Jt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:oe.meshphong_vert,fragmentShader:oe.meshphong_frag},standard:{uniforms:Un([bt.common,bt.envmap,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.roughnessmap,bt.metalnessmap,bt.fog,bt.lights,{emissive:{value:new Jt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag},toon:{uniforms:Un([bt.common,bt.aomap,bt.lightmap,bt.emissivemap,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.gradientmap,bt.fog,bt.lights,{emissive:{value:new Jt(0)}}]),vertexShader:oe.meshtoon_vert,fragmentShader:oe.meshtoon_frag},matcap:{uniforms:Un([bt.common,bt.bumpmap,bt.normalmap,bt.displacementmap,bt.fog,{matcap:{value:null}}]),vertexShader:oe.meshmatcap_vert,fragmentShader:oe.meshmatcap_frag},points:{uniforms:Un([bt.points,bt.fog]),vertexShader:oe.points_vert,fragmentShader:oe.points_frag},dashed:{uniforms:Un([bt.common,bt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:oe.linedashed_vert,fragmentShader:oe.linedashed_frag},depth:{uniforms:Un([bt.common,bt.displacementmap]),vertexShader:oe.depth_vert,fragmentShader:oe.depth_frag},normal:{uniforms:Un([bt.common,bt.bumpmap,bt.normalmap,bt.displacementmap,{opacity:{value:1}}]),vertexShader:oe.meshnormal_vert,fragmentShader:oe.meshnormal_frag},sprite:{uniforms:Un([bt.sprite,bt.fog]),vertexShader:oe.sprite_vert,fragmentShader:oe.sprite_frag},background:{uniforms:{uvTransform:{value:new Qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:oe.background_vert,fragmentShader:oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qt}},vertexShader:oe.backgroundCube_vert,fragmentShader:oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:oe.cube_vert,fragmentShader:oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:oe.equirect_vert,fragmentShader:oe.equirect_frag},distance:{uniforms:Un([bt.common,bt.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:oe.distance_vert,fragmentShader:oe.distance_frag},shadow:{uniforms:Un([bt.lights,bt.fog,{color:{value:new Jt(0)},opacity:{value:1}}]),vertexShader:oe.shadow_vert,fragmentShader:oe.shadow_frag}};ts.physical={uniforms:Un([ts.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qt},clearcoatNormalScale:{value:new it(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Qt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qt},sheen:{value:0},sheenColor:{value:new Jt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qt},transmissionSamplerSize:{value:new it},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qt},attenuationDistance:{value:0},attenuationColor:{value:new Jt(0)},specularColor:{value:new Jt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qt},anisotropyVector:{value:new it},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qt}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag};var Xh={r:0,b:0,g:0},Rb=new Ht,a_=new Qt;a_.set(-1,0,0,0,1,0,0,0,1);function Pb(i,t,e,n,s,r){let o=new Jt(0),a=s===!0?0:1,c,l,h=null,u=0,f=null,d=new WeakMap,p=null;function y(M){let T=M.isScene===!0?M.background:null;if(T&&T.isTexture){let _=T.mapping;(_===Ss||_===Vs||_===Ga||_===Wa)&&M.backgroundBlurriness>0&&T.isPMREMTexture===!1?T=g(M):T=t.get(T)}return T}function g(M){let T=M.background,_=d.get(M);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},d.set(M,_));let b=M.backgroundBlurriness;if(_.texture!==T||_.version!==T.pmremVersion||_.blurriness!==b){let R=T.image;if(!(R&&(T.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;p===null&&(p=new zd(i)),_.renderTarget=p.fromTexture(T,b,_.renderTarget),_.texture!==T&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),T.addEventListener("dispose",_.onTextureDispose),_.texture=T),_.version=T.pmremVersion,_.blurriness=b}return _.renderTarget.texture}function m(M){let T=!1,_=y(M);_===null?S(o,a):_&&_.isColor&&(S(_,1),T=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||T)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(M,T){let _=y(T);_&&_.isCubeTexture?(l===void 0&&(l=new Ge(new yi(1,1,1),new xi({name:"BackgroundCubeMaterial",uniforms:yr(ts.backgroundCube.uniforms),vertexShader:ts.backgroundCube.vertexShader,fragmentShader:ts.backgroundCube.fragmentShader,side:_n,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(b,R,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=_,l.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Rb.makeRotationFromEuler(T.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(a_),l.material.toneMapped=pe.getTransfer(_.colorSpace)!==Ee,(h!==_||u!==_.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,f=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new Ge(new Di(2,2),new xi({name:"BackgroundMaterial",uniforms:yr(ts.background.uniforms),vertexShader:ts.background.vertexShader,fragmentShader:ts.background.fragmentShader,side:Ni,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.toneMapped=pe.getTransfer(_.colorSpace)!==Ee,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,f=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function S(M,T){M.getRGB(Xh,Nd(i)),e.buffers.color.setClear(Xh.r,Xh.g,Xh.b,T,r)}function v(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(M,T=1){o.set(M),a=T,S(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(M){a=M,S(o,a)},render:m,addToRenderList:x,dispose:v}}function Ib(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(L,I,D,U,B){let G=!1,k=u(L,U,D,I);r!==k&&(r=k,l(r.object)),G=d(L,U,D,B),G&&p(L,U,D,B),B!==null&&t.update(B,i.ELEMENT_ARRAY_BUFFER),(G||o)&&(o=!1,v(L,I,D,U),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function c(){return i.createVertexArray()}function l(L){return i.bindVertexArray(L)}function h(L){return i.deleteVertexArray(L)}function u(L,I,D,U){let B=U.wireframe===!0,G=n[I.id];G===void 0&&(G={},n[I.id]=G);let k=L.isInstancedMesh===!0?L.id:0,J=G[k];J===void 0&&(J={},G[k]=J);let X=J[D.id];X===void 0&&(X={},J[D.id]=X);let j=X[B];return j===void 0&&(j=f(c()),X[B]=j),j}function f(L){let I=[],D=[],U=[];for(let B=0;B<e;B++)I[B]=0,D[B]=0,U[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:D,attributeDivisors:U,object:L,attributes:{},index:null}}function d(L,I,D,U){let B=r.attributes,G=I.attributes,k=0,J=D.getAttributes();for(let X in J)if(J[X].location>=0){let ct=B[X],Tt=G[X];if(Tt===void 0&&(X==="instanceMatrix"&&L.instanceMatrix&&(Tt=L.instanceMatrix),X==="instanceColor"&&L.instanceColor&&(Tt=L.instanceColor)),ct===void 0||ct.attribute!==Tt||Tt&&ct.data!==Tt.data)return!0;k++}return r.attributesNum!==k||r.index!==U}function p(L,I,D,U){let B={},G=I.attributes,k=0,J=D.getAttributes();for(let X in J)if(J[X].location>=0){let ct=G[X];ct===void 0&&(X==="instanceMatrix"&&L.instanceMatrix&&(ct=L.instanceMatrix),X==="instanceColor"&&L.instanceColor&&(ct=L.instanceColor));let Tt={};Tt.attribute=ct,ct&&ct.data&&(Tt.data=ct.data),B[X]=Tt,k++}r.attributes=B,r.attributesNum=k,r.index=U}function y(){let L=r.newAttributes;for(let I=0,D=L.length;I<D;I++)L[I]=0}function g(L){m(L,0)}function m(L,I){let D=r.newAttributes,U=r.enabledAttributes,B=r.attributeDivisors;D[L]=1,U[L]===0&&(i.enableVertexAttribArray(L),U[L]=1),B[L]!==I&&(i.vertexAttribDivisor(L,I),B[L]=I)}function x(){let L=r.newAttributes,I=r.enabledAttributes;for(let D=0,U=I.length;D<U;D++)I[D]!==L[D]&&(i.disableVertexAttribArray(D),I[D]=0)}function S(L,I,D,U,B,G,k){k===!0?i.vertexAttribIPointer(L,I,D,B,G):i.vertexAttribPointer(L,I,D,U,B,G)}function v(L,I,D,U){y();let B=U.attributes,G=D.getAttributes(),k=I.defaultAttributeValues;for(let J in G){let X=G[J];if(X.location>=0){let j=B[J];if(j===void 0&&(J==="instanceMatrix"&&L.instanceMatrix&&(j=L.instanceMatrix),J==="instanceColor"&&L.instanceColor&&(j=L.instanceColor)),j!==void 0){let ct=j.normalized,Tt=j.itemSize,$t=t.get(j);if($t===void 0)continue;let Y=$t.buffer,lt=$t.type,wt=$t.bytesPerElement,Ft=lt===i.INT||lt===i.UNSIGNED_INT||j.gpuType===rh;if(j.isInterleavedBufferAttribute){let xt=j.data,Ot=xt.isInterleavedBuffer===!0?xt.stride:xt.itemSize,Ue=j.offset;if(xt.isInstancedInterleavedBuffer||xt.isInstancedBufferAttribute){for(let zt=0;zt<X.locationSize;zt++)m(X.location+zt,xt.meshPerAttribute);L.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=xt.meshPerAttribute*xt.count)}else for(let zt=0;zt<X.locationSize;zt++)g(X.location+zt);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let zt=0;zt<X.locationSize;zt++)S(X.location+zt,Tt/X.locationSize,lt,ct,Ot*wt,(Ue+Tt/X.locationSize*zt)*wt,Ft)}else{if(j.isInstancedBufferAttribute){for(let xt=0;xt<X.locationSize;xt++)m(X.location+xt,j.meshPerAttribute);L.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let xt=0;xt<X.locationSize;xt++)g(X.location+xt);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let xt=0;xt<X.locationSize;xt++)S(X.location+xt,Tt/X.locationSize,lt,ct,Tt*wt,Tt/X.locationSize*xt*wt,Ft)}}else if(k!==void 0){let ct=k[J];if(ct!==void 0)switch(ct.length){case 2:i.vertexAttrib2fv(X.location,ct);break;case 3:i.vertexAttrib3fv(X.location,ct);break;case 4:i.vertexAttrib4fv(X.location,ct);break;default:i.vertexAttrib1fv(X.location,ct)}}}}x()}function M(){R();for(let L in n){let I=n[L];for(let D in I){let U=I[D];for(let B in U){let G=U[B];for(let k in G)h(G[k].object),delete G[k];delete U[B]}}delete n[L]}}function T(L){if(n[L.id]===void 0)return;let I=n[L.id];for(let D in I){let U=I[D];for(let B in U){let G=U[B];for(let k in G)h(G[k].object),delete G[k];delete U[B]}}delete n[L.id]}function _(L){for(let I in n){let D=n[I];for(let U in D){let B=D[U];if(B[L.id]===void 0)continue;let G=B[L.id];for(let k in G)h(G[k].object),delete G[k];delete B[L.id]}}}function b(L){for(let I in n){let D=n[I],U=L.isInstancedMesh===!0?L.id:0,B=D[U];if(B!==void 0){for(let G in B){let k=B[G];for(let J in k)h(k[J].object),delete k[J];delete B[G]}delete D[U],Object.keys(D).length===0&&delete n[I]}}}function R(){E(),o=!0,r!==s&&(r=s,l(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:E,dispose:M,releaseStatesOfGeometry:T,releaseStatesOfObject:b,releaseStatesOfProgram:_,initAttributes:y,enableAttribute:g,disableUnusedAttributes:x}}function Lb(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function o(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),e.update(l,n,h))}function a(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let f=0;for(let d=0;d<h;d++)f+=l[d];e.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Db(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==Oi&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let b=_===Fi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Qn&&_!==ui&&!b&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(Xt("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Xt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Xt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),M=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:y,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:x,maxVaryings:S,maxFragmentUniforms:v,maxSamples:M,samples:T}}function Nb(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Hn,a=new Qt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,y=u.clipIntersection,g=u.clipShadows,m=i.get(u);if(!s||p===null||p.length===0||r&&!g)r?h(null):l();else{let x=r?0:n,S=x*4,v=m.clippingState||null;c.value=v,v=h(p,f,S,d);for(let M=0;M!==S;++M)v[M]=e[M];m.clippingState=v,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,p){let y=u!==null?u.length:0,g=null;if(y!==0){if(g=c.value,p!==!0||g===null){let m=d+y*4,x=f.matrixWorldInverse;a.getNormalMatrix(x),(g===null||g.length<m)&&(g=new Float32Array(m));for(let S=0,v=d;S!==y;++S,v+=4)o.copy(u[S]).applyMatrix4(x,a),o.normal.toArray(g,v),g[v+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,g}}var Hg=256,Ub=3,Fb=20,c_=256,l_=16,Ob=3,Bb=new C,kb=new Jt,Zh=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Yh(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=Bb}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=c.autoClear,f=c.autoClearColor,d=c.autoClearDepth,p=c.autoClearStencil,y=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,y===null&&(t.background=c.getClearColor(kb));let g=new fo(n,s,h);return g.position.copy(a),g.update(c,t),c.autoClear=u,c.autoClearColor=f,c.autoClearDepth=d,c.autoClearStencil=p,t.background=y,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Hg,Wh(t))}_fromTexture(t,e){t.mapping===Ss||t.mapping===Vs?this._setSize(t.image.length===0?Hg:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=$h(t,!1,!1),n=Math.log2(t)-Ub;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=$h(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=zb(),this._integrationMaterial=Vb());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/l_);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-Ob)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let c=a>0?Math.log2(e)+.5*Math.log2(6/(c_*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Hb());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function zb(){return xo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${c_}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Vb(){return xo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:l_}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Hb(){return xo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Fb}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Gb(i){let t=new WeakMap,e=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Ga||d===Wa)if(t.has(f)){let p=t.get(f).texture;return a(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let y=new Qa(p.height);return y.fromEquirectangularTexture(i,f),t.set(f,y),f.addEventListener("dispose",l),a(y.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===Ga||d===Wa,y=d===Ss||d===Vs;if(p||y){let g=e.get(f),m=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==m)return n===null&&(n=new Zh(i)),g=p?n.fromEquirectangular(f,g):n.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,e.set(f,g),g.texture;if(g!==void 0)return g.texture;{let x=f.image;return p&&x&&x.height>0||y&&x&&c(x)?(n===null&&(n=new Zh(i)),g=p?n.fromEquirectangular(f):n.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,e.set(f,g),f.addEventListener("dispose",h),g.texture):null}}}return f}function a(f,d){return d===Ga?f.mapping=Ss:d===Wa&&(f.mapping=Vs),f}function c(f){let d=0,p=6;for(let y=0;y<p;y++)f[y]!==void 0&&d++;return d===p}function l(f){let d=f.target;d.removeEventListener("dispose",l);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function Wb(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Yi("WebGLRenderer: "+n+" extension not supported."),s}}}function Xb(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let y=r.get(p);y&&(t.remove(y),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,y){return s[y.id]!==void 0||(y.addEventListener("dispose",a),s[y.id]=new WeakRef(y),o.register(y,y.id,y),e.memory.geometries++),y}function h(p){let y=p.attributes;for(let g in y)t.update(y[g],i.ARRAY_BUFFER)}function u(p){let y=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let x=y!==null?y.count:g.count-1,S=g.count>=65535?_a:ga,v=new S(Math.ceil(x/3)*6,1),M=v.array;if(y!==null){let _=y.array;m=y.version;for(let b=0,R=0;b<x;b+=3){let E=_[b+0],L=_[b+1],I=_[b+2];M[R++]=E,M[R++]=L,M[R++]=L,M[R++]=I,M[R++]=I,M[R++]=E}}else{m=g.version;for(let _=0,b=0;_<x;_+=3){let R=_+0,E=_+1,L=_+2;M[b++]=R,M[b++]=E,M[b++]=E,M[b++]=L,M[b++]=L,M[b++]=R}}v.version=m;let T=r.get(p);T&&t.remove(T),r.set(p,v)}function f(p){let y=r.get(p);if(y){let g=p.index;g!==null&&y.version<g.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in s){let y=s[p].deref();y!==void 0&&c(y)}}return{get:l,update:h,getWireframeAttribute:f,dispose:d}}function qb(i,t,e){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function c(u,f){i.drawElements(n,f,r,u*o),e.update(f,n,1)}function l(u,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,u*o,d),e.update(f,n,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,d);let y=0;for(let g=0;g<d;g++)y+=f[g];e.update(y,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Yb(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:Wt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function $b(i,t,e){let n=new WeakMap,s=new He;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let R=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",R)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],x=a.morphAttributes.color||[],S=0;d===!0&&(S=1),p===!0&&(S=2),y===!0&&(S=3);let v=a.attributes.position.count*S,M=1;v>t.maxTextureSize&&(M=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let T=new Float32Array(v*M*4*u),_=new fa(T,v,M,u);_.type=ui,_.needsUpdate=!0;let b=S*4;for(let E=0;E<u;E++){let L=g[E],I=m[E],D=x[E],U=v*M*4*E;for(let B=0;B<L.count;B++){let G=B*b;d===!0&&(s.fromBufferAttribute(L,B),T[U+G+0]=s.x,T[U+G+1]=s.y,T[U+G+2]=s.z,T[U+G+3]=0),p===!0&&(s.fromBufferAttribute(I,B),T[U+G+4]=s.x,T[U+G+5]=s.y,T[U+G+6]=s.z,T[U+G+7]=0),y===!0&&(s.fromBufferAttribute(D,B),T[U+G+8]=s.x,T[U+G+9]=s.y,T[U+G+10]=s.z,T[U+G+11]=D.itemSize===4?s.w:1)}}f={count:u,texture:_,size:new it(v,M)},n.set(a,f),a.addEventListener("dispose",R)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let y=0;y<l.length;y++)d+=l[y];let p=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",p),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function Zb(i,t,e,n,s){let r=new WeakMap;function o(l){let h=s.render.frame,u=l.geometry,f=t.get(l,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function a(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var Jb={[fd]:"LINEAR_TONE_MAPPING",[dd]:"REINHARD_TONE_MAPPING",[pd]:"CINEON_TONE_MAPPING",[md]:"ACES_FILMIC_TONE_MAPPING",[_d]:"AGX_TONE_MAPPING",[yd]:"NEUTRAL_TONE_MAPPING",[gd]:"CUSTOM_TONE_MAPPING"};function Kb(i,t,e,n,s,r){let o=new ci(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,h=new nn;h.setAttribute("position",new he([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new he([0,2,0,0,2,0],2));let u=new Gl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Ge(h,u),d=new Va(-1,1,1,-1,0,1),p=null,y=null,g=!1,m,x=null,S=[],v=!1,M=performance.now();this.setSize=function(T,_){o.setSize(T,_),a!==null&&a.setSize(T,_),c!==null&&c.setSize(T,_);for(let b=0;b<S.length;b++){let R=S[b];R.setSize&&R.setSize(T,_)}},this.setEffects=function(T){S=T,v=S.length>0&&S[0].isRenderPass===!0;let _=o.width,b=o.height;S.length>0&&a===null&&(a=new ci(_,b,{type:Fi,depthBuffer:!1,stencilBuffer:!1}),c=new ci(_,b,{type:Fi,depthBuffer:!1,stencilBuffer:!1}));let R=s===!0&&S.some(E=>E.needsDepthTexture===!0);R!==(o.depthTexture!==null)&&(R===!0&&l===null&&(l=new xs(_,b),r===!0&&(l.format=ji,l.type=_r)),o.dispose(),o.depthTexture=R?l:null,o.resolveDepthBuffer=R,o.storeMultisampledDepthBuffer=R);for(let E=0;E<S.length;E++){let L=S[E];L.setSize&&L.setSize(_,b),R&&L.needsDepthTexture===!0&&L.setDepthTexture&&L.setDepthTexture(l)}},this.begin=function(T,_){if(g||T.toneMapping===vi&&S.length===0)return!1;if(x=_,_!==null){let b=_.width,R=_.height;(o.width!==b||o.height!==R)&&this.setSize(b,R)}return v===!1&&T.setRenderTarget(o),m=T.toneMapping,T.toneMapping=vi,!0},this.hasRenderPass=function(){return v},this.end=function(T){T.toneMapping=m,g=!0;let _=performance.now(),b=(_-M)/1e3;M=_;let R=o,E=a;for(let L=0;L<S.length;L++){let I=S[L];I.enabled!==!1&&(I.render(T,E,R,b),I.needsSwap!==!1&&(R=E,E=E===a?c:a))}if(p!==T.outputColorSpace||y!==T.toneMapping){p=T.outputColorSpace,y=T.toneMapping,u.defines={},pe.getTransfer(p)===Ee&&(u.defines.SRGB_TRANSFER="");let L=Jb[y];L&&(u.defines[L]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=R.texture,T.setRenderTarget(x),T.render(f,d),x=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var h_=new Wn,u_=new xs(1,1),f_=new ba(1),d_=new fa,p_=new Dl,m_=new Sa,Gg=[],Wg=[],Xg=new Float32Array(16),qg=new Float32Array(9),Yg=new Float32Array(4);function vo(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Gg[s];if(r===void 0&&(r=new Float32Array(s),Gg[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function yn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function xn(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function jh(i,t){let e=Wg[t];e===void 0&&(e=new Int32Array(t),Wg[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function jb(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Qb(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(yn(e,t))return;i.uniform2fv(this.addr,t),xn(e,t)}}function t1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(yn(e,t))return;i.uniform3fv(this.addr,t),xn(e,t)}}function e1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(yn(e,t))return;i.uniform4fv(this.addr,t),xn(e,t)}}function n1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(yn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),xn(e,t)}else{if(yn(e,n))return;Yg.set(n),i.uniformMatrix2fv(this.addr,!1,Yg),xn(e,n)}}function i1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(yn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),xn(e,t)}else{if(yn(e,n))return;qg.set(n),i.uniformMatrix3fv(this.addr,!1,qg),xn(e,n)}}function s1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(yn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),xn(e,t)}else{if(yn(e,n))return;Xg.set(n),i.uniformMatrix4fv(this.addr,!1,Xg),xn(e,n)}}function r1(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function o1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(yn(e,t))return;i.uniform2iv(this.addr,t),xn(e,t)}}function a1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(yn(e,t))return;i.uniform3iv(this.addr,t),xn(e,t)}}function c1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(yn(e,t))return;i.uniform4iv(this.addr,t),xn(e,t)}}function l1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function h1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(yn(e,t))return;i.uniform2uiv(this.addr,t),xn(e,t)}}function u1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(yn(e,t))return;i.uniform3uiv(this.addr,t),xn(e,t)}}function f1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(yn(e,t))return;i.uniform4uiv(this.addr,t),xn(e,t)}}function Qh(i){return i.version===0&&(i.compareFunction=Rd,i.needsUpdate=!0),i}function d1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Qh(u_):r=h_,e.setTexture2D(t||r,s)}function p1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||p_,s)}function m1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Qh(f_):r=m_,e.setTextureCube(t||r,s)}function g1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||d_,s)}function _1(i){switch(i){case 5126:return jb;case 35664:return Qb;case 35665:return t1;case 35666:return e1;case 35674:return n1;case 35675:return i1;case 35676:return s1;case 5124:case 35670:return r1;case 35667:case 35671:return o1;case 35668:case 35672:return a1;case 35669:case 35673:return c1;case 5125:return l1;case 36294:return h1;case 36295:return u1;case 36296:return f1;case 35678:case 36198:case 36298:case 36306:case 35682:return d1;case 35679:case 36299:case 36307:return p1;case 35680:case 36300:case 36308:case 36293:return m1;case 36289:case 36303:case 36311:case 36292:return g1}}function y1(i,t){i.uniform1fv(this.addr,t)}function x1(i,t){let e=vo(t,this.size,2);i.uniform2fv(this.addr,e)}function v1(i,t){let e=vo(t,this.size,3);i.uniform3fv(this.addr,e)}function S1(i,t){let e=vo(t,this.size,4);i.uniform4fv(this.addr,e)}function M1(i,t){let e=vo(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function b1(i,t){let e=vo(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function T1(i,t){let e=vo(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function E1(i,t){i.uniform1iv(this.addr,t)}function w1(i,t){i.uniform2iv(this.addr,t)}function A1(i,t){i.uniform3iv(this.addr,t)}function C1(i,t){i.uniform4iv(this.addr,t)}function R1(i,t){i.uniform1uiv(this.addr,t)}function P1(i,t){i.uniform2uiv(this.addr,t)}function I1(i,t){i.uniform3uiv(this.addr,t)}function L1(i,t){i.uniform4uiv(this.addr,t)}function D1(i,t,e){let n=this.cache,s=t.length,r=jh(e,s);yn(n,r)||(i.uniform1iv(this.addr,r),xn(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Qh(u_):o=h_;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function N1(i,t,e){let n=this.cache,s=t.length,r=jh(e,s);yn(n,r)||(i.uniform1iv(this.addr,r),xn(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||p_,r[o])}function U1(i,t,e){let n=this.cache,s=t.length,r=jh(e,s);yn(n,r)||(i.uniform1iv(this.addr,r),xn(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Qh(f_):o=m_;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function F1(i,t,e){let n=this.cache,s=t.length,r=jh(e,s);yn(n,r)||(i.uniform1iv(this.addr,r),xn(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||d_,r[o])}function O1(i){switch(i){case 5126:return y1;case 35664:return x1;case 35665:return v1;case 35666:return S1;case 35674:return M1;case 35675:return b1;case 35676:return T1;case 5124:case 35670:return E1;case 35667:case 35671:return w1;case 35668:case 35672:return A1;case 35669:case 35673:return C1;case 5125:return R1;case 36294:return P1;case 36295:return I1;case 36296:return L1;case 35678:case 36198:case 36298:case 36306:case 35682:return D1;case 35679:case 36299:case 36307:return N1;case 35680:case 36300:case 36308:case 36293:return U1;case 36289:case 36303:case 36311:case 36292:return F1}}var Vd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=_1(e.type)}},Hd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=O1(e.type)}},Gd=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Bd=/(\w+)(\])?(\[|\.)?/g;function $g(i,t){i.seq.push(t),i.map[t.id]=t}function B1(i,t,e){let n=i.name,s=n.length;for(Bd.lastIndex=0;;){let r=Bd.exec(n),o=Bd.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){$g(e,l===void 0?new Vd(a,i,t):new Hd(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Gd(a),$g(e,u)),e=u}}}var yo=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),c=t.getUniformLocation(e,a.name);B1(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Zg(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var k1=37297,z1=0;function V1(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Jg=new Qt;function H1(i){pe._getMatrix(Jg,pe.workingColorSpace,i);let t=`mat3( ${Jg.elements.map(e=>e.toFixed(4))} )`;switch(pe.getTransfer(i)){case ha:return[t,"LinearTransferOETF"];case Ee:return[t,"sRGBTransferOETF"];default:return Xt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Kg(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+V1(i.getShaderSource(t),a)}else return r}function G1(i,t){let e=H1(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var W1={[fd]:"Linear",[dd]:"Reinhard",[pd]:"Cineon",[md]:"ACESFilmic",[_d]:"AgX",[yd]:"Neutral",[gd]:"Custom"};function X1(i,t){let e=W1[t];return e===void 0?(Xt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var qh=new C;function q1(){pe.getLuminanceCoefficients(qh);let i=qh.x.toFixed(4),t=qh.y.toFixed(4),e=qh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Y1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ja).join(`
`)}function $1(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Z1(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ja(i){return i!==""}function jg(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Qg(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var J1=/^[ \t]*#include +<([\w\d./]+)>/gm;function Wd(i){return i.replace(J1,K1)}function K1(i,t){let e=oe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Wd(e)}var j1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function t_(i){return i.replace(j1,Q1)}function Q1(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function e_(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var tT={[dr]:"SHADOWMAP_TYPE_PCF",[po]:"SHADOWMAP_TYPE_VSM"};function eT(i){return tT[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var nT={[Vs]:"ENVMAP_MODE_REFRACTION"};function iT(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":nT[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var sT={[ih]:"ENVMAP_BLENDING_MULTIPLY",[mg]:"ENVMAP_BLENDING_MIX",[gg]:"ENVMAP_BLENDING_ADD"};function rT(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":sT[i.combine]||"ENVMAP_BLENDING_NONE"}function oT(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=eT(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=iT(e),u=rT(e),f=Y1(e),d=$1(r),p=s.createProgram(),y,g,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(ja).join(`
`),y.length>0&&(y+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(ja).join(`
`),g.length>0&&(g+=`
`)):(y=[e_(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ja).join(`
`),g=[e_(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==vi?"#define TONE_MAPPING":"",e.toneMapping!==vi?oe.tonemapping_pars_fragment:"",e.toneMapping!==vi?X1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",oe.colorspace_pars_fragment,G1("linearToOutputTexel",e.outputColorSpace),q1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ja).join(`
`)),o=Wd(o),o=jg(o,e),o=Qg(o,e),a=Wd(a),a=jg(a,e),a=Qg(a,e),o=t_(o),a=t_(a),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,y=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,g=["#define varying in",e.glslVersion===Pd?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Pd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let x=m+y+o,S=m+g+a,v=Zg(s,s.VERTEX_SHADER,x),M=Zg(s,s.FRAGMENT_SHADER,S);s.attachShader(p,v),s.attachShader(p,M),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function T(E){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(p)||"",I=s.getShaderInfoLog(v)||"",D=s.getShaderInfoLog(M)||"",U=L.trim(),B=I.trim(),G=D.trim(),k=!0,J=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(k=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,v,M);else{let X=Kg(s,v,"vertex"),j=Kg(s,M,"fragment");Wt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+U+`
`+X+`
`+j)}else U!==""?Xt("WebGLProgram: Program Info Log:",U):(B===""||G==="")&&(J=!1);J&&(E.diagnostics={runnable:k,programLog:U,vertexShader:{log:B,prefix:y},fragmentShader:{log:G,prefix:g}})}s.deleteShader(v),s.deleteShader(M),_=new yo(s,p),b=Z1(s,p)}let _;this.getUniforms=function(){return _===void 0&&T(this),_};let b;this.getAttributes=function(){return b===void 0&&T(this),b};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(p,k1)),R},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=z1++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=M,this}var aT=0,Xd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new qd(t),e.set(t,n)),n}},qd=class{constructor(t){this.id=aT++,this.code=t,this.usedTimes=0}};function cT(i){return i===Hs||i===Za||i===Ja}function lT(i,t,e,n,s,r){let o=new da,a=new Xd,c=new Set,l=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(_){return c.add(_),_===0?"uv":`uv${_}`}function p(_,b,R,E,L,I){let D=E.fog,U=L.geometry,B=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?E.environment:null,G=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,k=t.get(_.envMap||B,G),J=f[_.type],X=n.precision;_.precision!==null&&(X=n.getMaxPrecision(_.precision),X!==_.precision&&Xt("WebGLProgram.getParameters:",_.precision,"not supported, using",X,"instead."));let j=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ct=j!==void 0?j.length:0,Tt=0;U.morphAttributes.position!==void 0&&(Tt=1),U.morphAttributes.normal!==void 0&&(Tt=2),U.morphAttributes.color!==void 0&&(Tt=3);let $t,Y,lt,wt;if(J){let Mt=ts[J];$t=Mt.vertexShader,Y=Mt.fragmentShader}else{$t=_.vertexShader,Y=_.fragmentShader;let Mt=a.getVertexShaderStage(_),re=a.getFragmentShaderStage(_);a.update(_,Mt,re),lt=Mt.id,wt=re.id}let Ft=i.getRenderTarget(),xt=i.state.buffers.depth.getReversed(),Ot=L.isInstancedMesh===!0,Ue=L.isBatchedMesh===!0,zt=!!_.map,ne=!!_.matcap,ge=!!k,Q=ge&&k.isPMREMTexture===!0,dt=!!_.aoMap,at=!!_.lightMap,At=!!_.bumpMap&&_.wireframe===!1,yt=!!_.normalMap,ee=!!_.displacementMap,Ut=!!_.emissiveMap,ae=!!_.metalnessMap,fe=!!_.roughnessMap,ve=_.anisotropy>0,O=_.clearcoat>0,fn=_.diffuseRoughness>0,ce=_.dispersion>0,Fe=_.retroreflectivity>0,ht=_.iridescence>0,rn=_.sheen>0,Gt=_.transmission>0,jt=ve&&!!_.anisotropyMap,P=O&&!!_.clearcoatMap,w=O&&!!_.clearcoatNormalMap,z=O&&!!_.clearcoatRoughnessMap,tt=fn&&!!_.diffuseRoughnessMap,K=ht&&!!_.iridescenceMap,ut=ht&&!!_.iridescenceThicknessMap,mt=rn&&!!_.sheenColorMap,$=rn&&!!_.sheenRoughnessMap,Z=!!_.specularMap,pt=!!_.specularColorMap,Ct=!!_.specularIntensityMap,N=Gt&&!!_.transmissionMap,q=Gt&&!!_.thicknessMap,et=!!_.gradientMap,ot=!!_.alphaMap,vt=_.alphaTest>0,St=!!_.alphaHash,Yt=!!_.extensions,nt=vi;_.toneMapped&&(Ft===null||Ft.isXRRenderTarget===!0)&&(nt=i.toneMapping);let ie=Q?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,Nt={shaderID:J,shaderType:_.type,shaderName:_.name,vertexShader:$t,fragmentShader:Y,defines:_.defines,customVertexShaderID:lt,customFragmentShaderID:wt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:X,batching:Ue,batchingColor:Ue&&L._colorsTexture!==null,instancing:Ot,instancingColor:Ot&&L.instanceColor!==null,instancingMorph:Ot&&L.morphTexture!==null,outputColorSpace:Ft===null?i.outputColorSpace:Ft.isXRRenderTarget===!0?Ft.texture.colorSpace:pe.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:zt,matcap:ne,envMap:ge,envMapMode:ge&&k.mapping,envMapPMREM:Q,envMapMaxLod:Q?ie.length-1:null,envMapSize:Q?ie[0].width:null,aoMap:dt,lightMap:at,bumpMap:At,normalMap:yt,displacementMap:ee,emissiveMap:Ut,normalMapObjectSpace:yt&&_.normalMapType===xg,normalMapTangentSpace:yt&&_.normalMapType===Hh,packedNormalMap:yt&&_.normalMapType===Hh&&cT(_.normalMap.format),metalnessMap:ae,roughnessMap:fe,anisotropy:ve,anisotropyMap:jt,clearcoat:O,clearcoatMap:P,clearcoatNormalMap:w,clearcoatRoughnessMap:z,diffuseRoughness:fn,diffuseRoughnessMap:tt,dispersion:ce,retroreflection:Fe,iridescence:ht,iridescenceMap:K,iridescenceThicknessMap:ut,sheen:rn,sheenColorMap:mt,sheenRoughnessMap:$,specularMap:Z,specularColorMap:pt,specularIntensityMap:Ct,transmission:Gt,transmissionMap:N,thicknessMap:q,gradientMap:et,opaque:_.transparent===!1&&_.blending===mo&&_.alphaToCoverage===!1,alphaMap:ot,alphaTest:vt,alphaHash:St,combine:_.combine,mapUv:zt&&d(_.map.channel),aoMapUv:dt&&d(_.aoMap.channel),lightMapUv:at&&d(_.lightMap.channel),bumpMapUv:At&&d(_.bumpMap.channel),normalMapUv:yt&&d(_.normalMap.channel),displacementMapUv:ee&&d(_.displacementMap.channel),emissiveMapUv:Ut&&d(_.emissiveMap.channel),metalnessMapUv:ae&&d(_.metalnessMap.channel),roughnessMapUv:fe&&d(_.roughnessMap.channel),anisotropyMapUv:jt&&d(_.anisotropyMap.channel),clearcoatMapUv:P&&d(_.clearcoatMap.channel),clearcoatNormalMapUv:w&&d(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&d(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:tt&&d(_.diffuseRoughnessMap.channel),iridescenceMapUv:K&&d(_.iridescenceMap.channel),iridescenceThicknessMapUv:ut&&d(_.iridescenceThicknessMap.channel),sheenColorMapUv:mt&&d(_.sheenColorMap.channel),sheenRoughnessMapUv:$&&d(_.sheenRoughnessMap.channel),specularMapUv:Z&&d(_.specularMap.channel),specularColorMapUv:pt&&d(_.specularColorMap.channel),specularIntensityMapUv:Ct&&d(_.specularIntensityMap.channel),transmissionMapUv:N&&d(_.transmissionMap.channel),thicknessMapUv:q&&d(_.thicknessMap.channel),alphaMapUv:ot&&d(_.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(yt||ve),vertexNormals:!!U.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!U.attributes.uv&&(zt||ot),fog:!!D,useFog:_.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||U.attributes.normal===void 0&&yt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:xt,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ct,morphTextureStride:Tt,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbeGrids:I.filter(Mt=>Mt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:nt,decodeVideoTexture:zt&&_.map.isVideoTexture===!0&&pe.getTransfer(_.map.colorSpace)===Ee,decodeVideoTextureEmissive:Ut&&_.emissiveMap.isVideoTexture===!0&&pe.getTransfer(_.emissiveMap.colorSpace)===Ee,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===bn,flipSided:_.side===_n,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Yt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Yt&&_.extensions.multiDraw===!0||Ue)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Nt.vertexUv1s=c.has(1),Nt.vertexUv2s=c.has(2),Nt.vertexUv3s=c.has(3),c.clear(),Nt}function y(_){let b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(let R in _.defines)b.push(R),b.push(_.defines[R]);return _.isRawShaderMaterial===!1&&(g(b,_),m(b,_)),b.push(_.customProgramCacheKey),b.join()}function g(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapPMREM),_.push(b.envMapMaxLod),_.push(b.envMapSize),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.diffuseRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.numSunLights),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numSunLightShadows),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbeGrids),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function m(_,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function x(_){let b=f[_.type],R;if(b){let E=ts[b];R=Fg.clone(E.uniforms)}else R=_.uniforms;return R}function S(_,b){let R=h.get(b);return R!==void 0?++R.usedTimes:(R=new oT(i,b,_,s),l.push(R),h.set(b,R)),R}function v(_){if(--_.usedTimes===0){let b=l.indexOf(_);l[b]=l[l.length-1],l.pop(),h.delete(_.cacheKey),_.destroy()}}function M(_){a.remove(_)}function T(){a.dispose()}return{getParameters:p,getProgramCacheKey:y,getUniforms:x,acquireProgram:S,releaseProgram:v,releaseShaderCache:M,programs:l,dispose:T}}function hT(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function uT(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function n_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function i_(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,p,y,g,m){let x=i[t];return x===void 0?(x={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:y,renderOrder:f.renderOrder,z:g,group:m},i[t]=x):(x.id=f.id,x.object=f,x.geometry=d,x.material=p,x.materialVariant=o(f),x.groupOrder=y,x.renderOrder=f.renderOrder,x.z=g,x.group=m),t++,x}function c(f,d,p,y,g,m,x){x.reversedDepth===!0&&(g=-g);let S=a(f,d,p,y,g,m);p.transmission>0?n.push(S):p.transparent===!0?s.push(S):e.push(S)}function l(f,d,p,y,g,m){let x=a(f,d,p,y,g,m);p.transmission>0?n.unshift(x):p.transparent===!0?s.unshift(x):e.unshift(x)}function h(f,d){e.length>1&&e.sort(f||uT),n.length>1&&n.sort(d||n_),s.length>1&&s.sort(d||n_)}function u(){for(let f=t,d=i.length;f<d;f++){let p=i[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:u,sort:h}}function fT(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new i_,i.set(n,[o])):s>=r.length?(o=new i_,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function dT(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new C,color:new Jt};break;case"SpotLight":e={position:new C,direction:new C,color:new Jt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new Jt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new Jt,groundColor:new Jt};break;case"RectAreaLight":e={color:new Jt,position:new C,halfWidth:new C,halfHeight:new C};break}return i[t.id]=e,e}}}function pT(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new it};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new it};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new it,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var mT=0;function gT(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function _T(i){let t=new dT,e=pT(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new C,r=new Ht,o=new Ht;function a(l){let h=0,u=0,f=0,d=0,p=0,y=0,g=0,m=0,x=0,S=0,v=0,M=0,T=0,_=0,b=0,R=0;l.sort(gT);for(let L=0,I=l.length;L<I;L++){let D=l[L],U=D.color,B=D.intensity,G=D.distance,k=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===Hs?k=D.shadow.map.texture:k=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)h+=U.r*B,u+=U.g*B,f+=U.b*B;else if(D.isSunLight){let J=t.get(D);if(J.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let X=D.shadow,j=e.get(D);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),n.sunShadow[p]=j,n.sunShadowMap[p]=k;let ct=X.getViewportCount();for(let Tt=0;Tt<ct;Tt++)n.sunShadowMatrix[y+Tt]=X.getMatrix(Tt),n.sunShadowCascade[y+Tt]=X._cascadeData[Tt];y+=ct,p++}n.sun[d]=J,d++}else if(D.isDirectionalLight){let J=t.get(D);if(J.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let X=D.shadow,j=e.get(D);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,n.directionalShadow[g]=j,n.directionalShadowMap[g]=k,n.directionalShadowMatrix[g]=D.shadow.matrix,M++}n.directional[g]=J,g++}else if(D.isSpotLight){let J=t.get(D);J.position.setFromMatrixPosition(D.matrixWorld),J.color.copy(U).multiplyScalar(B),J.distance=G,J.coneCos=Math.cos(D.angle),J.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),J.decay=D.decay,n.spot[x]=J;let X=D.shadow;if(D.map&&(n.spotLightMap[b]=D.map,b++,X.updateMatrices(D),D.castShadow&&R++),n.spotLightMatrix[x]=X.matrix,D.castShadow){let j=e.get(D);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,n.spotShadow[x]=j,n.spotShadowMap[x]=k,_++}x++}else if(D.isRectAreaLight){let J=t.get(D);J.color.copy(U).multiplyScalar(B),J.halfWidth.set(D.width*.5,0,0),J.halfHeight.set(0,D.height*.5,0),n.rectArea[S]=J,S++}else if(D.isPointLight){let J=t.get(D);if(J.color.copy(D.color).multiplyScalar(D.intensity),J.distance=D.distance,J.decay=D.decay,D.castShadow){let X=D.shadow,j=e.get(D);j.shadowIntensity=X.intensity,j.shadowBias=X.bias,j.shadowNormalBias=X.normalBias,j.shadowRadius=X.radius,j.shadowMapSize=X.mapSize,j.shadowCameraNear=X.camera.near,j.shadowCameraFar=X.camera.far,n.pointShadow[m]=j,n.pointShadowMap[m]=k,n.pointShadowMatrix[m]=D.shadow.matrix,T++}n.point[m]=J,m++}else if(D.isHemisphereLight){let J=t.get(D);J.skyColor.copy(D.color).multiplyScalar(B),J.groundColor.copy(D.groundColor).multiplyScalar(B),n.hemi[v]=J,v++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=bt.LTC_FLOAT_1,n.rectAreaLTC2=bt.LTC_FLOAT_2):(n.rectAreaLTC1=bt.LTC_HALF_1,n.rectAreaLTC2=bt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let E=n.hash;(E.sunLength!==d||E.directionalLength!==g||E.pointLength!==m||E.spotLength!==x||E.rectAreaLength!==S||E.hemiLength!==v||E.numSunShadows!==p||E.numDirectionalShadows!==M||E.numPointShadows!==T||E.numSpotShadows!==_||E.numSpotMaps!==b)&&(n.sun.length=d,n.directional.length=g,n.spot.length=x,n.rectArea.length=S,n.point.length=m,n.hemi.length=v,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.directionalShadowMatrix.length=M,n.pointShadow.length=T,n.pointShadowMap.length=T,n.pointShadowMatrix.length=T,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+b-R,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=R,E.sunLength=d,E.directionalLength=g,E.pointLength=m,E.spotLength=x,E.rectAreaLength=S,E.hemiLength=v,E.numSunShadows=p,E.numDirectionalShadows=M,E.numPointShadows=T,E.numSpotShadows=_,E.numSpotMaps=b,n.version=mT++)}function c(l,h){let u=0,f=0,d=0,p=0,y=0,g=0,m=h.matrixWorldInverse;for(let x=0,S=l.length;x<S;x++){let v=l[x];if(v.isSunLight){let M=n.sun[u];M.direction.setFromMatrixPosition(v.matrixWorld),M.direction.transformDirection(m),u++}else if(v.isDirectionalLight){let M=n.directional[f];M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),f++}else if(v.isSpotLight){let M=n.spot[p];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(m),M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),p++}else if(v.isRectAreaLight){let M=n.rectArea[y];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(m),o.identity(),r.copy(v.matrixWorld),r.premultiply(m),o.extractRotation(r),M.halfWidth.set(v.width*.5,0,0),M.halfHeight.set(0,v.height*.5,0),M.halfWidth.applyMatrix4(o),M.halfHeight.applyMatrix4(o),y++}else if(v.isPointLight){let M=n.point[d];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(m),d++}else if(v.isHemisphereLight){let M=n.hemi[g];M.direction.setFromMatrixPosition(v.matrixWorld),M.direction.transformDirection(m),g++}}}return{setup:a,setupView:c,state:n}}function s_(i){let t=new _T(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):e.push(u)}function a(u){n.push(u)}function c(){t.setup(e),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function l(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function yT(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new s_(i),t.set(s,[a])):r>=o.length?(a=new s_(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var xT=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vT=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ST=[new C(1,0,0),new C(-1,0,0),new C(0,1,0),new C(0,-1,0),new C(0,0,1),new C(0,0,-1)],MT=[new C(0,-1,0),new C(0,-1,0),new C(0,0,1),new C(0,0,-1),new C(0,-1,0),new C(0,-1,0)],r_=new Ht,Ka=new C,kd=new C;function bT(i,t,e){let n=new Fs,s=new it,r=new it,o=new He,a=new Wl,c=new Xl,l={},h=e.maxTextureSize,u={[Ni]:_n,[_n]:Ni,[bn]:bn},f=new xi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new it},radius:{value:4}},vertexShader:xT,fragmentShader:vT}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new nn;p.setAttribute("position",new Ye(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Ge(p,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=dr;let m=this.type;this.render=function(T,_,b){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;this.type===J0&&(Xt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=dr);let R=i.getRenderTarget(),E=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),I=i.state;I.setBlending(pr),I.buffers.depth.getReversed()===!0?I.buffers.color.setClear(0,0,0,0):I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);let D=m!==this.type;D&&_.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(B=>B.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,B=T.length;U<B;U++){let G=T[U],k=G.shadow;if(k===void 0){Xt("WebGLShadowMap:",G,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);let J=k.getFrameExtents();s.multiply(J),r.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,k.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,k.mapSize.y=r.y));let X=i.state.buffers.depth.getReversed();if(k.camera._reversedDepth=X,k.map===null||D===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===po){if(G.isPointLight){Xt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new ci(s.x,s.y,{format:Hs,type:Fi,minFilter:Gn,magFilter:Gn,generateMipmaps:!1}),k.map.texture.name=G.name+".shadowMap",k.map.depthTexture=new xs(s.x,s.y,ui),k.map.depthTexture.name=G.name+".shadowMapDepth",k.map.depthTexture.format=$i,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=$e,k.map.depthTexture.magFilter=$e}else G.isPointLight?(k.map=new Qa(s.x),k.map.depthTexture=new ba(s.x,Ui)):(k.map=new ci(s.x,s.y),k.map.depthTexture=new xs(s.x,s.y,Ui)),k.map.depthTexture.name=G.name+".shadowMap",k.map.depthTexture.format=$i,this.type===dr?(k.map.depthTexture.compareFunction=X?Cd:Ad,k.map.depthTexture.minFilter=Gn,k.map.depthTexture.magFilter=Gn):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=$e,k.map.depthTexture.magFilter=$e);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==s.x||k.map.height!==s.y)&&k.map.setSize(s.x,s.y);let j=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();G.isPointLight!==!0&&k.updateMatrices(G,b);let ct=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:b.layers;for(let Tt=0;Tt<j;Tt++){let $t=k.getCamera(Tt);if(G.isPointLight){let Y=k.camera,lt=k.matrix,wt=G.distance||Y.far;wt!==Y.far&&(Y.far=wt,Y.updateProjectionMatrix()),Ka.setFromMatrixPosition(G.matrixWorld),Y.position.copy(Ka),kd.copy(Y.position),kd.add(ST[Tt]),Y.up.copy(MT[Tt]),Y.lookAt(kd),Y.updateMatrixWorld(),lt.makeTranslation(-Ka.x,-Ka.y,-Ka.z),r_.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),k._frustum.setFromProjectionMatrix(r_,Y.coordinateSystem,Y.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)i.setRenderTarget(k.map,Tt),i.clear();else{Tt===0&&(i.setRenderTarget(k.map),i.clear());let Y=k.getViewport(Tt);o.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),I.viewport(o)}n=k.getFrustum(Tt),v(_,b,$t,G,ct,this.type)}k.isPointLightShadow!==!0&&this.type===po&&x(k,b),k.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(R,E,L)};function x(T,_){let b=t.update(y);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,d.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),T.mapPass===null?T.mapPass=new ci(s.x,s.y,{format:Hs,type:Fi}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),f.uniforms.shadow_pass.value=T.map.depthTexture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(_,null,b,f,y,null),d.uniforms.shadow_pass.value=T.mapPass.texture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(_,null,b,d,y,null)}function S(T,_,b,R){let E=null,L=b.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(L!==void 0)E=L;else if(E=b.isPointLight===!0?c:a,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let I=E.uuid,D=_.uuid,U=l[I];U===void 0&&(U={},l[I]=U);let B=U[D];B===void 0&&(B=E.clone(),U[D]=B,_.addEventListener("dispose",M)),E=B}if(E.visible=_.visible,E.wireframe=_.wireframe,R===po?E.side=_.shadowSide!==null?_.shadowSide:_.side:E.side=_.shadowSide!==null?_.shadowSide:u[_.side],E.alphaMap=_.alphaMap,E.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,E.map=_.map,E.clipShadows=_.clipShadows,E.clippingPlanes=_.clippingPlanes,E.clipIntersection=_.clipIntersection,E.displacementMap=_.displacementMap,E.displacementScale=_.displacementScale,E.displacementBias=_.displacementBias,E.wireframeLinewidth=_.wireframeLinewidth,E.linewidth=_.linewidth,b.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let I=i.properties.get(E);I.light=b}return E}function v(T,_,b,R,E,L){if(T.visible===!1)return;if(T.layers.test(E)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&L===po)&&(!T.frustumCulled||T.intersectsFrustum(n))){T.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,T.matrixWorld);let U=t.update(T),B=T.material;if(Array.isArray(B)){let G=U.groups;for(let k=0,J=G.length;k<J;k++){let X=G[k],j=B[X.materialIndex];if(j&&j.visible){let ct=S(T,j,R,L);T.onBeforeShadow(i,T,_,b,U,ct,X),i.renderBufferDirect(b,null,U,ct,T,X),T.onAfterShadow(i,T,_,b,U,ct,X)}}}else if(B.visible){let G=S(T,B,R,L);T.onBeforeShadow(i,T,_,b,U,G,null),i.renderBufferDirect(b,null,U,G,T,null),T.onAfterShadow(i,T,_,b,U,G,null)}}let D=T.children;for(let U=0,B=D.length;U<B;U++)v(D[U],_,b,R,E,L)}function M(T){T.target.removeEventListener("dispose",M);for(let b in l){let R=l[b],E=T.target.uuid;E in R&&(R[E].dispose(),delete R[E])}}}function TT(i,t){function e(){let N=!1,q=new He,et=null,ot=new He(0,0,0,0);return{setMask:function(vt){et!==vt&&!N&&(i.colorMask(vt,vt,vt,vt),et=vt)},setLocked:function(vt){N=vt},setClear:function(vt,St,Yt,nt,ie){ie===!0&&(vt*=nt,St*=nt,Yt*=nt),q.set(vt,St,Yt,nt),ot.equals(q)===!1&&(i.clearColor(vt,St,Yt,nt),ot.copy(q))},reset:function(){N=!1,et=null,ot.set(-1,0,0,0)}}}function n(){let N=!1,q=!1,et=null,ot=null,vt=null;return{setReversed:function(St){if(q!==St){let Yt=t.get("EXT_clip_control");St?Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.ZERO_TO_ONE_EXT):Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.NEGATIVE_ONE_TO_ONE_EXT),q=St;let nt=vt;vt=null,this.setClear(nt)}},getReversed:function(){return q},setTest:function(St){St?xt(i.DEPTH_TEST):Ot(i.DEPTH_TEST)},setMask:function(St){et!==St&&!N&&(i.depthMask(St),et=St)},setFunc:function(St){if(q&&(St=Pg[St]),ot!==St){switch(St){case vl:i.depthFunc(i.NEVER);break;case Sl:i.depthFunc(i.ALWAYS);break;case Ml:i.depthFunc(i.LESS);break;case to:i.depthFunc(i.LEQUAL);break;case bl:i.depthFunc(i.EQUAL);break;case Tl:i.depthFunc(i.GEQUAL);break;case El:i.depthFunc(i.GREATER);break;case wl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ot=St}},setLocked:function(St){N=St},setClear:function(St){vt!==St&&(vt=St,q&&(St=1-St),i.clearDepth(St))},reset:function(){N=!1,et=null,ot=null,vt=null,q=!1}}}function s(){let N=!1,q=null,et=null,ot=null,vt=null,St=null,Yt=null,nt=null,ie=null;return{setTest:function(Nt){N||(Nt?xt(i.STENCIL_TEST):Ot(i.STENCIL_TEST))},setMask:function(Nt){q!==Nt&&!N&&(i.stencilMask(Nt),q=Nt)},setFunc:function(Nt,Mt,re){(et!==Nt||ot!==Mt||vt!==re)&&(i.stencilFunc(Nt,Mt,re),et=Nt,ot=Mt,vt=re)},setOp:function(Nt,Mt,re){(St!==Nt||Yt!==Mt||nt!==re)&&(i.stencilOp(Nt,Mt,re),St=Nt,Yt=Mt,nt=re)},setLocked:function(Nt){N=Nt},setClear:function(Nt){ie!==Nt&&(i.clearStencil(Nt),ie=Nt)},reset:function(){N=!1,q=null,et=null,ot=null,vt=null,St=null,Yt=null,nt=null,ie=null}}}let r=new e,o=new n,a=new s,c={},l=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],y=null,g=!1,m=null,x=null,S=null,v=null,M=null,T=null,_=null,b=new Jt(0,0,0),R=0,E=!1,L=null,I=null,D=null,U=null,B=null,G=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,J=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(X)[1]),k=J>=1):X.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),k=J>=2);let j=null,ct={},Tt=i.getParameter(i.SCISSOR_BOX),$t=i.getParameter(i.VIEWPORT),Y=new He().fromArray(Tt),lt=new He().fromArray($t);function wt(N,q,et,ot){let vt=new Uint8Array(4),St=i.createTexture();i.bindTexture(N,St),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Yt=0;Yt<et;Yt++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(q,0,i.RGBA,1,1,ot,0,i.RGBA,i.UNSIGNED_BYTE,vt):i.texImage2D(q+Yt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,vt);return St}let Ft={};Ft[i.TEXTURE_2D]=wt(i.TEXTURE_2D,i.TEXTURE_2D,1),Ft[i.TEXTURE_CUBE_MAP]=wt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ft[i.TEXTURE_2D_ARRAY]=wt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ft[i.TEXTURE_3D]=wt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),xt(i.DEPTH_TEST),o.setFunc(to),yt(!1),ee(od),xt(i.CULL_FACE),at(pr);function xt(N){h[N]!==!0&&(i.enable(N),h[N]=!0)}function Ot(N){h[N]!==!1&&(i.disable(N),h[N]=!1)}function Ue(N,q){return N===i.FRAMEBUFFER?f[i.DRAW_FRAMEBUFFER]===q&&f[i.READ_FRAMEBUFFER]===q?!1:(i.bindFramebuffer(i.FRAMEBUFFER,q),f[i.DRAW_FRAMEBUFFER]=q,f[i.READ_FRAMEBUFFER]=q,!0):f[N]===q?!1:(i.bindFramebuffer(N,q),f[N]=q,!0)}function zt(N){return N===i.FRAMEBUFFER&&(N=i.DRAW_FRAMEBUFFER),f[N]||null}function ne(N,q){let et=p,ot=!1;if(N){et=d.get(q),et===void 0&&(et=[],d.set(q,et));let vt=N.textures;if(et.length!==vt.length||et[0]!==i.COLOR_ATTACHMENT0){for(let St=0,Yt=vt.length;St<Yt;St++)et[St]=i.COLOR_ATTACHMENT0+St;et.length=vt.length,ot=!0}}else et[0]!==i.BACK&&(et[0]=i.BACK,ot=!0);ot&&i.drawBuffers(et)}function ge(N){return y!==N?(i.useProgram(N),y=N,!0):!1}let Q={[mr]:i.FUNC_ADD,[j0]:i.FUNC_SUBTRACT,[Q0]:i.FUNC_REVERSE_SUBTRACT};Q[tg]=i.MIN,Q[eg]=i.MAX;let dt={[ng]:i.ZERO,[ig]:i.ONE,[sg]:i.SRC_COLOR,[hd]:i.SRC_ALPHA,[hg]:i.SRC_ALPHA_SATURATE,[cg]:i.DST_COLOR,[og]:i.DST_ALPHA,[rg]:i.ONE_MINUS_SRC_COLOR,[ud]:i.ONE_MINUS_SRC_ALPHA,[lg]:i.ONE_MINUS_DST_COLOR,[ag]:i.ONE_MINUS_DST_ALPHA,[ug]:i.CONSTANT_COLOR,[fg]:i.ONE_MINUS_CONSTANT_COLOR,[dg]:i.CONSTANT_ALPHA,[pg]:i.ONE_MINUS_CONSTANT_ALPHA};function at(N,q,et,ot,vt,St,Yt,nt,ie,Nt){if(N===pr){g===!0&&(Ot(i.BLEND),g=!1);return}if(g===!1&&(xt(i.BLEND),g=!0),N!==K0){if(N!==m||Nt!==E){if((x!==mr||M!==mr)&&(i.blendEquation(i.FUNC_ADD),x=mr,M=mr),Nt)switch(N){case mo:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ad:i.blendFunc(i.ONE,i.ONE);break;case cd:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ld:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Wt("WebGLState: Invalid blending: ",N);break}else switch(N){case mo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ad:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case cd:Wt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ld:Wt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Wt("WebGLState: Invalid blending: ",N);break}S=null,v=null,T=null,_=null,b.set(0,0,0),R=0,m=N,E=Nt}return}vt=vt||q,St=St||et,Yt=Yt||ot,(q!==x||vt!==M)&&(i.blendEquationSeparate(Q[q],Q[vt]),x=q,M=vt),(et!==S||ot!==v||St!==T||Yt!==_)&&(i.blendFuncSeparate(dt[et],dt[ot],dt[St],dt[Yt]),S=et,v=ot,T=St,_=Yt),(nt.equals(b)===!1||ie!==R)&&(i.blendColor(nt.r,nt.g,nt.b,ie),b.copy(nt),R=ie),m=N,E=!1}function At(N,q){N.side===bn?Ot(i.CULL_FACE):xt(i.CULL_FACE);let et=N.side===_n;q&&(et=!et),yt(et),N.blending===mo&&N.transparent===!1?at(pr):at(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);let ot=N.stencilWrite;a.setTest(ot),ot&&(a.setMask(N.stencilWriteMask),a.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),a.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),ae(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?xt(i.SAMPLE_ALPHA_TO_COVERAGE):Ot(i.SAMPLE_ALPHA_TO_COVERAGE)}function yt(N){L!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),L=N)}function ee(N){N!==$0?(xt(i.CULL_FACE),N!==I&&(N===od?i.cullFace(i.BACK):N===Z0?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ot(i.CULL_FACE),I=N}function Ut(N){N!==D&&(k&&i.lineWidth(N),D=N)}function ae(N,q,et){N?(xt(i.POLYGON_OFFSET_FILL),(U!==q||B!==et)&&(U=q,B=et,o.getReversed()&&(q=-q,et=-et),i.polygonOffset(q,et))):Ot(i.POLYGON_OFFSET_FILL)}function fe(N){N?xt(i.SCISSOR_TEST):Ot(i.SCISSOR_TEST)}function ve(N){N===void 0&&(N=i.TEXTURE0+G-1),j!==N&&(i.activeTexture(N),j=N)}function O(N,q,et){et===void 0&&(j===null?et=i.TEXTURE0+G-1:et=j);let ot=ct[et];ot===void 0&&(ot={type:void 0,texture:void 0},ct[et]=ot),(ot.type!==N||ot.texture!==q)&&(j!==et&&(i.activeTexture(et),j=et),i.bindTexture(N,q||Ft[N]),ot.type=N,ot.texture=q)}function fn(){let N=ct[j];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function ce(){try{i.compressedTexImage2D(...arguments)}catch(N){Wt("WebGLState:",N)}}function Fe(){try{i.compressedTexImage3D(...arguments)}catch(N){Wt("WebGLState:",N)}}function ht(){try{i.texSubImage2D(...arguments)}catch(N){Wt("WebGLState:",N)}}function rn(){try{i.texSubImage3D(...arguments)}catch(N){Wt("WebGLState:",N)}}function Gt(){try{i.compressedTexSubImage2D(...arguments)}catch(N){Wt("WebGLState:",N)}}function jt(){try{i.compressedTexSubImage3D(...arguments)}catch(N){Wt("WebGLState:",N)}}function P(){try{i.texStorage2D(...arguments)}catch(N){Wt("WebGLState:",N)}}function w(){try{i.texStorage3D(...arguments)}catch(N){Wt("WebGLState:",N)}}function z(){try{i.texImage2D(...arguments)}catch(N){Wt("WebGLState:",N)}}function tt(){try{i.texImage3D(...arguments)}catch(N){Wt("WebGLState:",N)}}function K(N){return u[N]!==void 0?u[N]:i.getParameter(N)}function ut(N,q){u[N]!==q&&(i.pixelStorei(N,q),u[N]=q)}function mt(N){Y.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),Y.copy(N))}function $(N){lt.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),lt.copy(N))}function Z(N,q){let et=l.get(q);et===void 0&&(et=new WeakMap,l.set(q,et));let ot=et.get(N);ot===void 0&&(ot=i.getUniformBlockIndex(q,N.name),i.uniformBlockBinding(q,ot,ot),et.set(N,ot))}function pt(N,q,et){let vt=l.get(q).get(N);c[vt]!==et&&(i.bindBufferBase(i.UNIFORM_BUFFER,vt,et),c[vt]=et)}function Ct(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},j=null,ct={},f={},c={},d=new WeakMap,p=[],y=null,g=!1,m=null,x=null,S=null,v=null,M=null,T=null,_=null,b=new Jt(0,0,0),R=0,E=!1,L=null,I=null,D=null,U=null,B=null,Y.set(0,0,i.canvas.width,i.canvas.height),lt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:xt,disable:Ot,bindFramebuffer:Ue,getBoundFramebuffer:zt,drawBuffers:ne,useProgram:ge,setBlending:at,setMaterial:At,setFlipSided:yt,setCullFace:ee,setLineWidth:Ut,setPolygonOffset:ae,setScissorTest:fe,activeTexture:ve,bindTexture:O,unbindTexture:fn,compressedTexImage2D:ce,compressedTexImage3D:Fe,texImage2D:z,texImage3D:tt,pixelStorei:ut,getParameter:K,updateUBOMapping:Z,uniformBlockBinding:pt,texStorage2D:P,texStorage3D:w,texSubImage2D:ht,texSubImage3D:rn,compressedTexSubImage2D:Gt,compressedTexSubImage3D:jt,scissor:mt,viewport:$,reset:Ct}}function ET(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new it,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,y=new FinalizationRegistry(P=>p.delete(P)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,w){return g?new OffscreenCanvas(P,w):ua("canvas")}function x(P,w,z){let tt=1,K=jt(P);if((K.width>z||K.height>z)&&(tt=z/Math.max(K.width,K.height)),tt<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let ut=Math.floor(tt*K.width),mt=Math.floor(tt*K.height);f===void 0&&(f=m(ut,mt));let $=w?m(ut,mt):f;return $.width=ut,$.height=mt,$.getContext("2d").drawImage(P,0,0,ut,mt),Xt("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+ut+"x"+mt+")."),$}else return"data"in P&&Xt("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),P;return P}function S(P){return P.type===ui&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:P.generateMipmaps}function v(P){i.generateMipmap(P)}function M(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(P,w,z,tt,K,ut=!1){if(P!==null){if(i[P]!==void 0)return i[P];Xt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let mt;tt&&(mt=t.get("EXT_texture_norm16"),mt||Xt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=w;if(w===i.RED&&(z===i.FLOAT&&($=i.R32F),z===i.HALF_FLOAT&&($=i.R16F),z===i.UNSIGNED_BYTE&&($=i.R8),z===i.UNSIGNED_SHORT&&mt&&($=mt.R16_EXT),z===i.SHORT&&mt&&($=mt.R16_SNORM_EXT)),w===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.R8UI),z===i.UNSIGNED_SHORT&&($=i.R16UI),z===i.UNSIGNED_INT&&($=i.R32UI),z===i.BYTE&&($=i.R8I),z===i.SHORT&&($=i.R16I),z===i.INT&&($=i.R32I)),w===i.RG&&(z===i.FLOAT&&($=i.RG32F),z===i.HALF_FLOAT&&($=i.RG16F),z===i.UNSIGNED_BYTE&&($=i.RG8),z===i.UNSIGNED_SHORT&&mt&&($=mt.RG16_EXT),z===i.SHORT&&mt&&($=mt.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.RG8UI),z===i.UNSIGNED_SHORT&&($=i.RG16UI),z===i.UNSIGNED_INT&&($=i.RG32UI),z===i.BYTE&&($=i.RG8I),z===i.SHORT&&($=i.RG16I),z===i.INT&&($=i.RG32I)),w===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.RGB8UI),z===i.UNSIGNED_SHORT&&($=i.RGB16UI),z===i.UNSIGNED_INT&&($=i.RGB32UI),z===i.BYTE&&($=i.RGB8I),z===i.SHORT&&($=i.RGB16I),z===i.INT&&($=i.RGB32I)),w===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.RGBA8UI),z===i.UNSIGNED_SHORT&&($=i.RGBA16UI),z===i.UNSIGNED_INT&&($=i.RGBA32UI),z===i.BYTE&&($=i.RGBA8I),z===i.SHORT&&($=i.RGBA16I),z===i.INT&&($=i.RGBA32I)),w===i.RGB&&(z===i.UNSIGNED_SHORT&&mt&&($=mt.RGB16_EXT),z===i.SHORT&&mt&&($=mt.RGB16_SNORM_EXT),z===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),z===i.UNSIGNED_INT_10F_11F_11F_REV&&($=i.R11F_G11F_B10F)),w===i.RGBA){let Z=ut?ha:pe.getTransfer(K);z===i.FLOAT&&($=i.RGBA32F),z===i.HALF_FLOAT&&($=i.RGBA16F),z===i.UNSIGNED_BYTE&&($=Z===Ee?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT&&mt&&($=mt.RGBA16_EXT),z===i.SHORT&&mt&&($=mt.RGBA16_SNORM_EXT),z===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function _(P,w){let z;return P?w===null||w===Ui||w===_r?z=i.DEPTH24_STENCIL8:w===ui?z=i.DEPTH32F_STENCIL8:w===go&&(z=i.DEPTH24_STENCIL8,Xt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Ui||w===_r?z=i.DEPTH_COMPONENT24:w===ui?z=i.DEPTH_COMPONENT32F:w===go&&(z=i.DEPTH_COMPONENT16),z}function b(P,w){return S(P)===!0||P.isFramebufferTexture&&P.minFilter!==$e&&P.minFilter!==Gn?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function R(P){let w=new WeakRef(P);n.get(P).__ref=w,p.add(w),y.register(P,w,w)}function E(P){let w=n.get(P).__ref;w!==void 0&&(p.delete(w),y.unregister(w))}function L(P){D(P.target)}function I(P){U(P.target)}function D(P){P.removeEventListener("dispose",L),E(P),G(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&u.delete(P)}function U(P){P.removeEventListener("dispose",I),E(P),J(P)}function B(){for(let P of p){let w=P.deref();w!==void 0&&(w.isRenderTarget===!0?U(w):D(w))}p.clear(),u.clear()}function G(P){let w=n.get(P);if(w.__webglInit===void 0)return;let z=P.source,tt=d.get(z);if(tt){let K=tt[w.__cacheKey];K.usedTimes--,K.usedTimes===0&&k(P),Object.keys(tt).length===0&&d.delete(z)}n.remove(P)}function k(P){let w=n.get(P);i.deleteTexture(w.__webglTexture);let z=P.source,tt=d.get(z);delete tt[w.__cacheKey],o.memory.textures--}function J(P){let w=n.get(P);w.__depthDisposeCallback&&w.__depthDisposeCallback();let z=P.depthTexture;if(z&&z.renderTarget===P&&D(z),P.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(w.__webglFramebuffer[K]))for(let ut=0;ut<w.__webglFramebuffer[K].length;ut++)i.deleteFramebuffer(w.__webglFramebuffer[K][ut]);else i.deleteFramebuffer(w.__webglFramebuffer[K]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[K])}else{if(Array.isArray(w.__webglFramebuffer))for(let K=0;K<w.__webglFramebuffer.length;K++)i.deleteFramebuffer(w.__webglFramebuffer[K]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let K=0;K<w.__webglColorRenderbuffer.length;K++)w.__webglColorRenderbuffer[K]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[K]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let tt=P.textures;for(let K=0,ut=tt.length;K<ut;K++){let mt=n.get(tt[K]);mt.__webglTexture&&(i.deleteTexture(mt.__webglTexture),o.memory.textures--),n.remove(tt[K])}n.remove(P)}let X=0;function j(){X=0}function ct(){return X}function Tt(P){X=P}function $t(){let P=X;return P>=s.maxTextures&&Xt("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,P}function Y(P){let w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.mipmapsAutoUpdate),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function lt(P,w){let z=n.get(P);if(P.isVideoTexture&&rn(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&z.__version!==P.version){let tt=P.image;if(tt===null)Xt("WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)Xt("WebGLRenderer: Texture marked for update but image is incomplete");else{at(z,P,w);return}}else P.isExternalTexture&&(z.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+w)}function wt(P,w){let z=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&z.__version!==P.version){at(z,P,w);return}else P.isExternalTexture&&(z.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+w)}function Ft(P,w){let z=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&z.__version!==P.version){at(z,P,w);return}e.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+w)}function xt(P,w){let z=n.get(P);if(P.version>0&&z.__version!==P.version){At(z,P,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+w)}let Ot={[Al]:i.REPEAT,[qi]:i.CLAMP_TO_EDGE,[Cl]:i.MIRRORED_REPEAT},Ue={[$e]:i.NEAREST,[sh]:i.NEAREST_MIPMAP_NEAREST,[vd]:i.NEAREST_MIPMAP_LINEAR,[Gn]:i.LINEAR,[_g]:i.LINEAR_MIPMAP_NEAREST,[gr]:i.LINEAR_MIPMAP_LINEAR},zt={[Sg]:i.NEVER,[Rd]:i.ALWAYS,[Mg]:i.LESS,[Ad]:i.LEQUAL,[bg]:i.EQUAL,[Cd]:i.GEQUAL,[Tg]:i.GREATER,[Eg]:i.NOTEQUAL};function ne(P,w){let z=w.magFilter,tt=w.minFilter;if(w.type===ui&&w.format!==$i&&w.format!==ji&&t.has("OES_texture_float_linear")===!1&&((z!==$e||tt!==$e&&tt!==sh)&&Yi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),z=$e,tt=tt!==$e&&tt!==Gn&&w.mipmaps.length>0?sh:$e),i.texParameteri(P,i.TEXTURE_WRAP_S,Ot[w.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,Ot[w.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,Ot[w.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,Ue[z]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,Ue[tt]),w.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,zt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===$e||w.minFilter!==vd&&w.minFilter!==gr||w.type===ui&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let K=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function ge(P,w){let z=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",L),R(w));let tt=w.source,K=d.get(tt);K===void 0&&(K={},d.set(tt,K));let ut=Y(w);if(ut!==P.__cacheKey){K[ut]===void 0&&(K[ut]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,z=!0),K[ut].usedTimes++;let mt=K[P.__cacheKey];mt!==void 0&&(K[P.__cacheKey].usedTimes--,mt.usedTimes===0&&k(w)),P.__cacheKey=ut,P.__webglTexture=K[ut].texture}return z}function Q(P,w,z){return Math.floor(Math.floor(P/z)/w)}function dt(P,w,z,tt){let ut=P.updateRanges;if(ut.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,z,tt,w.data);else{ut.sort((Ct,N)=>Ct.start-N.start);let mt=0;for(let Ct=1;Ct<ut.length;Ct++){let N=ut[mt],q=ut[Ct],et=N.start+N.count,ot=Q(q.start,w.width,4),vt=Q(N.start,w.width,4);q.start<=et+1&&ot===vt&&Q(q.start+q.count-1,w.width,4)===ot?N.count=Math.max(N.count,q.start+q.count-N.start):(++mt,ut[mt]=q)}ut.length=mt+1;let $=e.getParameter(i.UNPACK_ROW_LENGTH),Z=e.getParameter(i.UNPACK_SKIP_PIXELS),pt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let Ct=0,N=ut.length;Ct<N;Ct++){let q=ut[Ct],et=Math.floor(q.start/4),ot=Math.ceil(q.count/4),vt=et%w.width,St=Math.floor(et/w.width),Yt=ot,nt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,vt),e.pixelStorei(i.UNPACK_SKIP_ROWS,St),e.texSubImage2D(i.TEXTURE_2D,0,vt,St,Yt,nt,z,tt,w.data)}P.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,$),e.pixelStorei(i.UNPACK_SKIP_PIXELS,Z),e.pixelStorei(i.UNPACK_SKIP_ROWS,pt)}}function at(P,w,z){let tt=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(tt=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(tt=i.TEXTURE_3D);let K=ge(P,w),ut=w.source;e.bindTexture(tt,P.__webglTexture,i.TEXTURE0+z);let mt=n.get(ut);if(ut.version!==mt.__version||K===!0){if(e.activeTexture(i.TEXTURE0+z),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let nt=pe.getPrimaries(pe.workingColorSpace),ie=w.colorSpace===Ms?null:pe.getPrimaries(w.colorSpace),Nt=w.colorSpace===Ms||nt===ie?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Nt)}e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let Z=x(w.image,!1,s.maxTextureSize);Z=Gt(w,Z);let pt=r.convert(w.format,w.colorSpace),Ct=r.convert(w.type),N=T(w.internalFormat,pt,Ct,w.normalized,w.colorSpace,w.isVideoTexture);ne(tt,w);let q,et=w.mipmaps,ot=w.isVideoTexture!==!0,vt=mt.__version===void 0||K===!0,St=ut.dataReady,Yt=b(w,Z);if(w.isDepthTexture)N=_(w.format===ji,w.type),vt&&(ot?e.texStorage2D(i.TEXTURE_2D,1,N,Z.width,Z.height):e.texImage2D(i.TEXTURE_2D,0,N,Z.width,Z.height,0,pt,Ct,null));else if(w.isDataTexture)if(et.length>0){ot&&vt&&e.texStorage2D(i.TEXTURE_2D,Yt,N,et[0].width,et[0].height);for(let nt=0,ie=et.length;nt<ie;nt++)q=et[nt],ot?St&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,q.width,q.height,pt,Ct,q.data):e.texImage2D(i.TEXTURE_2D,nt,N,q.width,q.height,0,pt,Ct,q.data);w.generateMipmaps=!1}else ot?(vt&&e.texStorage2D(i.TEXTURE_2D,Yt,N,Z.width,Z.height),St&&dt(w,Z,pt,Ct)):e.texImage2D(i.TEXTURE_2D,0,N,Z.width,Z.height,0,pt,Ct,Z.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){ot&&vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Yt,N,et[0].width,et[0].height,Z.depth);for(let nt=0,ie=et.length;nt<ie;nt++)if(q=et[nt],w.format!==Oi)if(pt!==null)if(ot){if(St)if(w.layerUpdates.size>0){let Nt=Od(q.width,q.height,w.format,w.type);for(let Mt of w.layerUpdates){let re=q.data.subarray(Mt*Nt/q.data.BYTES_PER_ELEMENT,(Mt+1)*Nt/q.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,Mt,q.width,q.height,1,pt,re)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,q.width,q.height,Z.depth,pt,q.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,nt,N,q.width,q.height,Z.depth,0,q.data,0,0);else Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ot?St&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,q.width,q.height,Z.depth,pt,Ct,q.data):e.texImage3D(i.TEXTURE_2D_ARRAY,nt,N,q.width,q.height,Z.depth,0,pt,Ct,q.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{ot&&vt&&e.texStorage2D(i.TEXTURE_2D,Yt,N,et[0].width,et[0].height);for(let nt=0,ie=et.length;nt<ie;nt++)q=et[nt],w.format!==Oi?pt!==null?ot?St&&e.compressedTexSubImage2D(i.TEXTURE_2D,nt,0,0,q.width,q.height,pt,q.data):e.compressedTexImage2D(i.TEXTURE_2D,nt,N,q.width,q.height,0,q.data):Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ot?St&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,q.width,q.height,pt,Ct,q.data):e.texImage2D(i.TEXTURE_2D,nt,N,q.width,q.height,0,pt,Ct,q.data)}else if(w.isDataArrayTexture)if(ot){if(vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Yt,N,Z.width,Z.height,Z.depth),St)if(w.layerUpdates.size>0){let nt=Od(Z.width,Z.height,w.format,w.type);for(let ie of w.layerUpdates){let Nt=Z.data.subarray(ie*nt/Z.data.BYTES_PER_ELEMENT,(ie+1)*nt/Z.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ie,Z.width,Z.height,1,pt,Ct,Nt)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,pt,Ct,Z.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,N,Z.width,Z.height,Z.depth,0,pt,Ct,Z.data);else if(w.isData3DTexture)ot?(vt&&e.texStorage3D(i.TEXTURE_3D,Yt,N,Z.width,Z.height,Z.depth),St&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,pt,Ct,Z.data)):e.texImage3D(i.TEXTURE_3D,0,N,Z.width,Z.height,Z.depth,0,pt,Ct,Z.data);else if(w.isFramebufferTexture){if(vt)if(ot)e.texStorage2D(i.TEXTURE_2D,Yt,N,Z.width,Z.height);else{let nt=Z.width,ie=Z.height;for(let Nt=0;Nt<Yt;Nt++)e.texImage2D(i.TEXTURE_2D,Nt,N,nt,ie,0,pt,Ct,null),nt>>=1,ie>>=1}}else if(w.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let nt=i.canvas;if(nt.getAttribute("content")!=="drawable"&&nt.setAttribute("content","drawable"),Z.hasAttribute("drawable")||Z.setAttribute("drawable",""),Z.parentNode!==nt){nt.appendChild(Z),u.add(w),nt.onpaint=re=>{let dn=re.changedElements;for(let wi of u)dn.includes(wi.image)&&(wi.needsUpdate=!0)},nt.requestPaint();return}let ie;try{ie=nt.getElementImageDefaultSize(Z)}catch(re){if(re.name!=="InvalidStateError")throw re;nt.requestPaint();return}let Nt=Math.ceil(ie.width),Mt=Math.ceil(ie.height);if(Nt===0||Mt===0)return;(vt||P.__width!==Nt||P.__height!==Mt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Nt,Mt,0,i.RGBA,i.UNSIGNED_BYTE,null),P.__width=Nt,P.__height=Mt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,Z,{width:Nt,height:Mt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(et.length>0){if(ot&&vt){let nt=jt(et[0]);e.texStorage2D(i.TEXTURE_2D,Yt,N,nt.width,nt.height)}for(let nt=0,ie=et.length;nt<ie;nt++)q=et[nt],ot?St&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,pt,Ct,q):e.texImage2D(i.TEXTURE_2D,nt,N,pt,Ct,q);w.generateMipmaps=!1}else if(ot){if(vt){let nt=jt(Z);e.texStorage2D(i.TEXTURE_2D,Yt,N,nt.width,nt.height)}St&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,pt,Ct,Z)}else e.texImage2D(i.TEXTURE_2D,0,N,pt,Ct,Z);S(w)&&w.mipmapsAutoUpdate===!0&&v(tt),mt.__version=ut.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function At(P,w,z){if(w.image.length!==6)return;let tt=ge(P,w),K=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+z);let ut=n.get(K);if(K.version!==ut.__version||tt===!0){e.activeTexture(i.TEXTURE0+z);let mt=pe.getPrimaries(pe.workingColorSpace),$=w.colorSpace===Ms?null:pe.getPrimaries(w.colorSpace),Z=w.colorSpace===Ms||mt===$?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let pt=w.isCompressedTexture||w.image[0].isCompressedTexture,Ct=w.image[0]&&w.image[0].isDataTexture,N=[];for(let Mt=0;Mt<6;Mt++)!pt&&!Ct?N[Mt]=x(w.image[Mt],!0,s.maxCubemapSize):N[Mt]=Ct?w.image[Mt].image:w.image[Mt],N[Mt]=Gt(w,N[Mt]);let q=N[0],et=r.convert(w.format,w.colorSpace),ot=r.convert(w.type),vt=T(w.internalFormat,et,ot,w.normalized,w.colorSpace),St=w.isVideoTexture!==!0,Yt=ut.__version===void 0||tt===!0,nt=K.dataReady,ie=b(w,q);ne(i.TEXTURE_CUBE_MAP,w);let Nt;if(w.isDepthTexture){if(vt=_(w.format===ji,w.type),Yt)if(St)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,vt,q.width,q.height);else for(let Mt=0;Mt<6;Mt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,vt,q.width,q.height,0,et,ot,null)}else if(pt){St&&Yt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ie,vt,q.width,q.height);for(let Mt=0;Mt<6;Mt++){Nt=N[Mt].mipmaps;for(let re=0;re<Nt.length;re++){let dn=Nt[re];w.format!==Oi?et!==null?St?nt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,re,0,0,dn.width,dn.height,et,dn.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,re,vt,dn.width,dn.height,0,dn.data):Xt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):St?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,re,0,0,dn.width,dn.height,et,ot,dn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,re,vt,dn.width,dn.height,0,et,ot,dn.data)}}}else{if(Nt=w.mipmaps,St&&Yt){Nt.length>0&&ie++;let Mt=jt(N[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ie,vt,Mt.width,Mt.height)}for(let Mt=0;Mt<6;Mt++)if(Ct){St?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,N[Mt].width,N[Mt].height,et,ot,N[Mt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,vt,N[Mt].width,N[Mt].height,0,et,ot,N[Mt].data);for(let re=0;re<Nt.length;re++){let wi=Nt[re].image[Mt].image;St?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,re+1,0,0,wi.width,wi.height,et,ot,wi.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,re+1,vt,wi.width,wi.height,0,et,ot,wi.data)}}else{St?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,0,0,et,ot,N[Mt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,0,vt,et,ot,N[Mt]);for(let re=0;re<Nt.length;re++){let dn=Nt[re];St?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,re+1,0,0,et,ot,dn.image[Mt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Mt,re+1,vt,et,ot,dn.image[Mt])}}}S(w)&&w.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),ut.__version=K.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function yt(P,w,z,tt,K,ut){let mt=r.convert(z.format,z.colorSpace),$=r.convert(z.type),Z=T(z.internalFormat,mt,$,z.normalized,z.colorSpace),pt=n.get(w),Ct=n.get(z);if(Ct.__renderTarget=w,!pt.__hasExternalTextures){let N=Math.max(1,w.width>>ut),q=Math.max(1,w.height>>ut);K===i.TEXTURE_3D||K===i.TEXTURE_2D_ARRAY?e.texImage3D(K,ut,Z,N,q,w.depth,0,mt,$,null):e.texImage2D(K,ut,Z,N,q,0,mt,$,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),ht(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,tt,K,Ct.__webglTexture,0,Fe(w)):(K===i.TEXTURE_2D||K>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,tt,K,Ct.__webglTexture,ut),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ee(P,w,z){if(i.bindRenderbuffer(i.RENDERBUFFER,P),w.depthBuffer){let tt=w.depthTexture,K=tt&&tt.isDepthTexture?tt.type:null,ut=_(w.stencilBuffer,K),mt=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ht(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Fe(w),ut,w.width,w.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Fe(w),ut,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,ut,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,mt,i.RENDERBUFFER,P)}else{let tt=w.textures;for(let K=0;K<tt.length;K++){let ut=tt[K],mt=r.convert(ut.format,ut.colorSpace),$=r.convert(ut.type),Z=T(ut.internalFormat,mt,$,ut.normalized,ut.colorSpace);ht(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Fe(w),Z,w.width,w.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Fe(w),Z,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,Z,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ut(P,w,z){let tt=w.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let K=n.get(w.depthTexture);K.__renderTarget=w;let ut=tt?w.depthTexture.image[0]:w.depthTexture.image;(!K.__webglTexture||ut.width!==w.width||ut.height!==w.height)&&(ut.width=w.width,ut.height=w.height,w.depthTexture.needsUpdate=!0),tt?xt(w.depthTexture,0):lt(w.depthTexture,0);let mt=K.__webglTexture,$=Fe(w),Z=tt?i.TEXTURE_CUBE_MAP_POSITIVE_X+z:i.TEXTURE_2D,pt=w.depthTexture.format===ji?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===$i)ht(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pt,Z,mt,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,pt,Z,mt,0);else if(w.depthTexture.format===ji)ht(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pt,Z,mt,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,pt,Z,mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ae(P){let w=n.get(P),z=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){let tt=P.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),tt){let K=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,tt.removeEventListener("dispose",K)};tt.addEventListener("dispose",K),w.__depthDisposeCallback=K}w.__boundDepthTexture=tt}if(P.depthTexture&&!w.__autoAllocateDepthBuffer)if(z)for(let tt=0;tt<6;tt++)Ut(w.__webglFramebuffer[tt],P,tt);else P.texture.mipmaps.length>0?Ut(w.__webglFramebuffer[0],P,0):Ut(w.__webglFramebuffer,P,0);else if(z){w.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[tt]),w.__webglDepthbuffer[tt]===void 0)w.__webglDepthbuffer[tt]=i.createRenderbuffer(),ee(w.__webglDepthbuffer[tt],P,!1);else{let K=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ut=w.__webglDepthbuffer[tt];i.bindRenderbuffer(i.RENDERBUFFER,ut),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,ut)}}else if(P.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),ee(w.__webglDepthbuffer,P,!1);else{let K=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ut=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ut),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,ut)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function fe(P,w,z){let tt=n.get(P);w!==void 0&&yt(tt.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&ae(P)}function ve(P){let w=P.texture,z=n.get(P),tt=n.get(w);P.addEventListener("dispose",I),R(P);let K=P.textures,ut=P.isWebGLCubeRenderTarget===!0,mt=K.length>1;if(mt||(tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture()),tt.__version=w.version,o.memory.textures++),ut){z.__webglFramebuffer=[];for(let $=0;$<6;$++)if(w.mipmaps.length>0){z.__webglFramebuffer[$]=[];for(let Z=0;Z<w.mipmaps.length;Z++)z.__webglFramebuffer[$][Z]=i.createFramebuffer()}else z.__webglFramebuffer[$]=i.createFramebuffer()}else{if(w.mipmaps.length>0){z.__webglFramebuffer=[];for(let $=0;$<w.mipmaps.length;$++)z.__webglFramebuffer[$]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(mt)for(let $=0,Z=K.length;$<Z;$++){let pt=n.get(K[$]);pt.__webglTexture===void 0&&(pt.__webglTexture=i.createTexture(),o.memory.textures++)}if(P.samples>0&&ht(P)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let $=0;$<K.length;$++){let Z=K[$];z.__webglColorRenderbuffer[$]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[$]);let pt=r.convert(Z.format,Z.colorSpace),Ct=r.convert(Z.type),N=T(Z.internalFormat,pt,Ct,Z.normalized,Z.colorSpace,P.isXRRenderTarget===!0),q=Fe(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,q,N,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.RENDERBUFFER,z.__webglColorRenderbuffer[$])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),ee(z.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ut){e.bindTexture(i.TEXTURE_CUBE_MAP,tt.__webglTexture),ne(i.TEXTURE_CUBE_MAP,w);for(let $=0;$<6;$++)if(w.mipmaps.length>0)for(let Z=0;Z<w.mipmaps.length;Z++)yt(z.__webglFramebuffer[$][Z],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Z);else yt(z.__webglFramebuffer[$],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);S(w)?v(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}else if(mt){for(let $=0,Z=K.length;$<Z;$++){let pt=K[$],Ct=n.get(pt),N=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(N=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(N,Ct.__webglTexture),ne(N,pt),yt(z.__webglFramebuffer,P,pt,i.COLOR_ATTACHMENT0+$,N,0),S(pt)&&v(N)}e.unbindTexture()}else{let $=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&($=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture($,tt.__webglTexture),ne($,w),w.mipmaps.length>0)for(let Z=0;Z<w.mipmaps.length;Z++)yt(z.__webglFramebuffer[Z],P,w,i.COLOR_ATTACHMENT0,$,Z);else yt(z.__webglFramebuffer,P,w,i.COLOR_ATTACHMENT0,$,0);S(w)?v($):w.mipmaps.length>0&&i.texParameteri($,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}P.depthBuffer&&ae(P)}function O(P){let w=P.textures;for(let z=0,tt=w.length;z<tt;z++){let K=w[z];if(S(K)&&K.mipmapsAutoUpdate===!0){let ut=M(P),mt=n.get(K).__webglTexture;e.bindTexture(ut,mt),v(ut),e.unbindTexture()}}}let fn=[];function ce(P){if(P.samples>0){if(ht(P)===!1){let w=P.textures,z=P.width,tt=P.height,K=i.COLOR_BUFFER_BIT,ut=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,mt=n.get(P),$=w.length>1;if($)for(let pt=0;pt<w.length;pt++)e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,mt.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,mt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let pt=0;pt<w.length;pt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(K|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(K|=i.STENCIL_BUFFER_BIT)),$){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,mt.__webglColorRenderbuffer[pt]);let Ct=n.get(w[pt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ct,0)}i.blitFramebuffer(0,0,z,tt,0,0,z,tt,K,i.NEAREST),c===!0&&(fn.length=0,fn.push(i.COLOR_ATTACHMENT0+pt),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&fn.push(ut),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,fn))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),$)for(let pt=0;pt<w.length;pt++){e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,mt.__webglColorRenderbuffer[pt]);let Ct=n.get(w[pt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,mt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,Ct,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,mt.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&c){let w=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Fe(P){return Math.min(s.maxSamples,P.samples)}function ht(P){let w=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function rn(P){let w=o.render.frame;h.get(P)!==w&&(h.set(P,w),P.update())}function Gt(P,w){let z=P.colorSpace,tt=P.format,K=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||z!==la&&z!==Ms&&(pe.getTransfer(z)===Ee?(tt!==Oi||K!==Qn)&&Xt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Wt("WebGLTextures: Unsupported texture color space:",z)),w}function jt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=$t,this.resetTextureUnits=j,this.getTextureUnits=ct,this.setTextureUnits=Tt,this.setTexture2D=lt,this.setTexture2DArray=wt,this.setTexture3D=Ft,this.setTextureCube=xt,this.rebindTextures=fe,this.setupRenderTarget=ve,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=ce,this.setupDepthRenderbuffer=ae,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=ht,this.dispose=B}function wT(i,t){function e(n,s=Ms){let r,o=pe.getTransfer(s);if(n===Qn)return i.UNSIGNED_BYTE;if(n===oh)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ah)return i.UNSIGNED_SHORT_5_5_5_1;if(n===bd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Td)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Sd)return i.BYTE;if(n===Md)return i.SHORT;if(n===go)return i.UNSIGNED_SHORT;if(n===rh)return i.INT;if(n===Ui)return i.UNSIGNED_INT;if(n===ui)return i.FLOAT;if(n===Fi)return i.HALF_FLOAT;if(n===Ed)return i.ALPHA;if(n===wd)return i.RGB;if(n===Oi)return i.RGBA;if(n===$i)return i.DEPTH_COMPONENT;if(n===ji)return i.DEPTH_STENCIL;if(n===ch)return i.RED;if(n===lh)return i.RED_INTEGER;if(n===Hs)return i.RG;if(n===hh)return i.RG_INTEGER;if(n===uh)return i.RGBA_INTEGER;if(n===Xa||n===qa||n===Ya||n===$a)if(o===Ee)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Xa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===qa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===$a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Xa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===qa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ya)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===$a)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===fh||n===dh||n===ph||n===mh)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===fh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===dh)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ph)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===mh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===gh||n===_h||n===yh||n===xh||n===vh||n===Za||n===Sh)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===gh||n===_h)return o===Ee?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===yh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===xh)return r.COMPRESSED_R11_EAC;if(n===vh)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Za)return r.COMPRESSED_RG11_EAC;if(n===Sh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Mh||n===bh||n===Th||n===Eh||n===wh||n===Ah||n===Ch||n===Rh||n===Ph||n===Ih||n===Lh||n===Dh||n===Nh||n===Uh)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Mh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===bh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Th)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Eh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===wh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ah)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ch)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Rh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ph)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ih)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Lh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Dh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Nh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Uh)return o===Ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Fh||n===Oh||n===Bh)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Fh)return o===Ee?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Oh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Bh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===kh||n===zh||n===Ja||n===Vh)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===kh)return r.COMPRESSED_RED_RGTC1_EXT;if(n===zh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ja)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Vh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===_r?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var AT=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,CT=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Yd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Ta(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new xi({vertexShader:AT,fragmentShader:CT,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ge(new Di(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},$d=class extends Zi{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,p=null,y=typeof XRWebGLBinding<"u",g=new Yd,m={},x=e.getContextAttributes(),S=null,v=null,M=[],T=[],_=new it,b=null,R=null,E=new Nn;E.viewport=new He;let L=new Nn;L.viewport=new He;let I=[E,L],D=new nh,U=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let lt=M[Y];return lt===void 0&&(lt=new so,M[Y]=lt),lt.getTargetRaySpace()},this.getControllerGrip=function(Y){let lt=M[Y];return lt===void 0&&(lt=new so,M[Y]=lt),lt.getGripSpace()},this.getHand=function(Y){let lt=M[Y];return lt===void 0&&(lt=new so,M[Y]=lt),lt.getHandSpace()};function G(Y){let lt=T.indexOf(Y.inputSource);if(lt===-1)return;let wt=M[lt];wt!==void 0&&(wt.update(Y.inputSource,Y.frame,l||o),wt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function k(){s.removeEventListener("select",G),s.removeEventListener("selectstart",G),s.removeEventListener("selectend",G),s.removeEventListener("squeeze",G),s.removeEventListener("squeezestart",G),s.removeEventListener("squeezeend",G),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",J);for(let Y=0;Y<M.length;Y++){let lt=T[Y];lt!==null&&(T[Y]=null,M[Y].disconnect(lt))}U=null,B=null,g.reset();for(let Y in m)delete m[Y];if(t.setRenderTarget(S),d=null,f=null,u=null,s=null,v=null,$t.stop(),n.isPresenting=!1,t.setPixelRatio(b),t.setSize(_.width,_.height,!1),R!==null){let Y=R.camera;Y.fov=R.fov,Y.zoom=R.zoom,Y.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&Xt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&Xt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(S=t.getRenderTarget(),s.addEventListener("select",G),s.addEventListener("selectstart",G),s.addEventListener("selectend",G),s.addEventListener("squeeze",G),s.addEventListener("squeezestart",G),s.addEventListener("squeezeend",G),s.addEventListener("end",k),s.addEventListener("inputsourceschange",J),x.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(_),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let wt=null,Ft=null,xt=null;x.depth&&(xt=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,wt=x.stencil?ji:$i,Ft=x.stencil?_r:Ui);let Ot={colorFormat:e.RGBA8,depthFormat:xt,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Ot),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),v=new ci(f.textureWidth,f.textureHeight,{format:Oi,type:Qn,depthTexture:new xs(f.textureWidth,f.textureHeight,Ft,void 0,void 0,void 0,void 0,void 0,void 0,wt),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let wt={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,wt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new ci(d.framebufferWidth,d.framebufferHeight,{format:Oi,type:Qn,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),$t.setContext(s),$t.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function J(Y){for(let lt=0;lt<Y.removed.length;lt++){let wt=Y.removed[lt],Ft=T.indexOf(wt);Ft>=0&&(T[Ft]=null,M[Ft].disconnect(wt))}for(let lt=0;lt<Y.added.length;lt++){let wt=Y.added[lt],Ft=T.indexOf(wt);if(Ft===-1){for(let Ot=0;Ot<M.length;Ot++)if(Ot>=T.length){T.push(wt),Ft=Ot;break}else if(T[Ot]===null){T[Ot]=wt,Ft=Ot;break}if(Ft===-1)break}let xt=M[Ft];xt&&xt.connect(wt)}}function X(Y,lt){lt===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(lt.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let lt=Y.near,wt=Y.far;g.texture!==null&&(g.depthNear>0&&(lt=g.depthNear),g.depthFar>0&&(wt=g.depthFar)),D.near=L.near=E.near=lt,D.far=L.far=E.far=wt,(U!==D.near||B!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),U=D.near,B=D.far),D.layers.mask=Y.layers.mask|6,E.layers.mask=D.layers.mask&-5,L.layers.mask=D.layers.mask&-3;let Ft=Y.parent,xt=D.cameras;X(D,Ft);for(let Ot=0;Ot<xt.length;Ot++)X(xt[Ot],Ft);D.projectionMatrix.copy(E.projectionMatrix),D.projectionMatrixInverse.copy(E.projectionMatrixInverse),R===null&&Y.isPerspectiveCamera&&(R={camera:Y,fov:Y.fov,zoom:Y.zoom}),j(Y,D,Ft)};function j(Y,lt,wt){wt===null?Y.matrix.copy(lt.matrixWorld):(Y.matrix.copy(wt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(lt.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(lt.projectionMatrix),Y.projectionMatrixInverse.copy(lt.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Pl*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(Y){c=Y,f!==null&&(f.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(D)},this.getCameraTexture=function(Y){return m[Y]};let ct=null;function Tt(Y,lt){if(h=lt.getViewerPose(l||o),p=lt,h!==null){let wt=h.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let Ft=!1;wt.length!==D.cameras.length&&(D.cameras.length=0,Ft=!0);for(let zt=0;zt<wt.length;zt++){let ne=wt[zt],ge=null;if(d!==null)ge=d.getViewport(ne);else{let dt=u.getViewSubImage(f,ne);ge=dt.viewport,zt===0&&(t.setRenderTargetTextures(v,dt.colorTexture,dt.depthStencilTexture),t.setRenderTarget(v))}let Q=I[zt];Q===void 0&&(Q=new Nn,Q.layers.enable(zt),Q.viewport=new He,I[zt]=Q),Q.matrix.fromArray(ne.transform.matrix),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.projectionMatrix.fromArray(ne.projectionMatrix),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert(),Q.viewport.set(ge.x,ge.y,ge.width,ge.height),zt===0&&(D.matrix.copy(Q.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Ft===!0&&D.cameras.push(Q)}let xt=s.enabledFeatures;if(xt&&xt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=n.getBinding();let zt=u.getDepthInformation(wt[0]);zt&&zt.isValid&&zt.texture&&g.init(zt,s.renderState)}if(xt&&xt.includes("camera-access")&&y){t.state.unbindTexture(),u=n.getBinding();for(let zt=0;zt<wt.length;zt++){let ne=wt[zt].camera;if(ne){let ge=m[ne];ge||(ge=new Ta,m[ne]=ge);let Q=u.getCameraImage(ne);ge.sourceTexture=Q}}}}for(let wt=0;wt<M.length;wt++){let Ft=T[wt],xt=M[wt];Ft!==null&&xt!==void 0&&xt.update(Ft,lt,l||o)}ct&&ct(Y,lt),lt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:lt}),p=null}let $t=new o_;$t.setAnimationLoop(Tt),this.setAnimationLoop=function(Y){ct=Y},this.dispose=function(){}}},RT=new Ht,g_=new Qt;g_.set(-1,0,0,0,1,0,0,0,1);function PT(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Nd(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,x,S,v){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&d(g,m,v)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),y(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?c(g,m,x,S):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===_n&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===_n&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let x=t.get(m),S=x.envMap,v=x.envMapRotation;S&&(g.envMap.value=S,g.envMapRotation.value.setFromMatrix4(RT.makeRotationFromEuler(v)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(g_),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,x,S){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*x,g.scale.value=S*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,x){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===_n&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function y(g,m){let x=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function IT(i,t,e,n){let s={},r={};function o(x,S){let v=S.program;n.uniformBlockBinding(x,v,s[x.id])}function a(x,S){let v=s[x.id];v===void 0&&(p(x),v=c(x),s[x.id]=v,x.addEventListener("dispose",g));let M=S.program;n.updateUBOMapping(x,M);let T=t.render.frame;r[x.id]!==T&&(l(x),r[x.id]=T)}function c(x){let S=i.createBuffer(),v=x.__size,M=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,v,M),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function l(x){let S=s[x.id],v=x.uniforms,M=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let T=0,_=v.length;T<_;T++){let b=v[T];if(Array.isArray(b))for(let R=0,E=b.length;R<E;R++)h(b[R],T,R,M);else h(b,T,0,M)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(x,S,v,M){if(f(x,S,v,M)===!0){let T=x.__offset,_=x.value;if(Array.isArray(_)){let b=0;for(let R=0;R<_.length;R++){let E=_[R],L=y(E,!0);u(E,x.__data,b),b+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,x.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,T,x.__data)}}function u(x,S,v){typeof x=="number"||typeof x=="boolean"?S[v]=x:x.isMatrix3?(S[v]=x.elements[0],S[v+1]=x.elements[1],S[v+2]=x.elements[2],S[v+3]=0,S[v+4]=x.elements[3],S[v+5]=x.elements[4],S[v+6]=x.elements[5],S[v+7]=0,S[v+8]=x.elements[6],S[v+9]=x.elements[7],S[v+10]=x.elements[8],S[v+11]=0):ArrayBuffer.isView(x)?S.set(x.subarray(0,S.length-v),v):x.toArray(S,v)}function f(x,S,v,M){let T=x.value,_=S+"_"+v;if(Array.isArray(T)){M[_]===void 0&&(M[_]=[]);let b=M[_],R=!1;for(let E=0;E<T.length;E++)d(T[E],b,E)===!0&&(R=!0);return R}return d(T,M,_)}function d(x,S,v){if(S[v]===void 0)return typeof x=="number"||typeof x=="boolean"?S[v]=x:ArrayBuffer.isView(x)?S[v]=x.slice():S[v]=x.clone(),!0;{let M=S[v];if(typeof x=="number"||typeof x=="boolean"){if(M!==x)return S[v]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(M.equals(x)===!1)return M.copy(x),!0}}return!1}function p(x){let S=x.uniforms,v=0,M=16;for(let _=0,b=S.length;_<b;_++){let R=Array.isArray(S[_])?S[_]:[S[_]];for(let E=0,L=R.length;E<L;E++){let I=R[E],D=Array.isArray(I.value)?I.value:[I.value],U=Array.isArray(S[_])||Array.isArray(I.value),B=v;for(let k=0,J=D.length;k<J;k++){let X=D[k],j=y(X,U),ct=v%M,Tt=ct%j.boundary,$t=ct+Tt;v+=Tt,$t!==0&&M-$t<j.storage&&(v+=M-$t),k===0&&(B=v),v+=j.storage}let G=I.type==="int"?Int32Array:I.type==="uint"?Uint32Array:Float32Array;I.__data=new G((v-B)/Float32Array.BYTES_PER_ELEMENT),I.__offset=B}}let T=v%M;return T>0&&(v+=M-T),x.__size=v,x.__cache={},this}function y(x,S){let v={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(v.boundary=4,v.storage=4):x.isVector2?(v.boundary=8,v.storage=8):x.isVector3||x.isColor?(v.boundary=16,v.storage=12):x.isVector4?(v.boundary=16,v.storage=16):x.isMatrix3?(v.boundary=16,v.storage=48):x.isMatrix4?(v.boundary=16,v.storage=64):x.isTexture?Xt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(v.boundary=16,v.storage=x.byteLength):Xt("WebGLRenderer: Unsupported uniform value type.",x),S===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function g(x){let S=x.target;S.removeEventListener("dispose",g),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function m(){for(let x in s)i.deleteBuffer(s[x]);s={},r={}}return{bind:o,update:a,dispose:m}}var LT=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Qi=null;function DT(){return Qi===null&&(Qi=new ya(LT,16,16,Hs,Fi),Qi.name="DFG_LUT",Qi.minFilter=Gn,Qi.magFilter=Gn,Qi.wrapS=qi,Qi.wrapT=qi,Qi.generateMipmaps=!1,Qi.needsUpdate=!0),Qi}var Jh=class{constructor(t={}){let{canvas:e=Ag(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Qn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let y=d,g=new Set([uh,hh,lh]),m=new Set([Qn,Ui,go,_r,oh,ah]),x=new Uint32Array(4),S=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[],intensity:[]},M=null,T=null,_=[],b=[],R=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=vi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,L=!1,I=null,D=null,U=null,B=null;this._outputColorSpace=Vn;let G=0,k=0,J=null,X=-1,j=null,ct=new He,Tt=new He,$t=null,Y=new Jt(0),lt=0,wt=e.width,Ft=e.height,xt=1,Ot=null,Ue=null,zt=new He(0,0,wt,Ft),ne=new He(0,0,wt,Ft),ge=!1,Q=new Fs,dt=new Nl,at=!1,At=!1,yt=new Ht,ee=new C,Ut=new He,ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},fe=!1;function ve(){return J===null?xt:1}let O=n;function fn(A,F){return e.getContext(A,F)}let ce,Fe,ht,rn,Gt,jt,P,w,z,tt,K,ut,mt,$,Z,pt,Ct,N,q,et,ot,vt,St;try{let A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ie,!1),e.addEventListener("webglcontextrestored",Nt,!1),e.addEventListener("webglcontextcreationerror",Mt,!1),O===null){let F="webgl2";if(O=fn(F,A),O===null)throw fn(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Yt()}catch(A){throw e.removeEventListener("webglcontextlost",ie,!1),e.removeEventListener("webglcontextrestored",Nt,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),Wt("WebGLRenderer: "+A.message),A}function Yt(){ce=new Wb(O),ce.init(),ot=new wT(O,ce),Fe=new Db(O,ce,t,ot),ht=new TT(O,ce),Fe.reversedDepthBuffer&&f&&ht.buffers.depth.setReversed(!0),D=O.createFramebuffer(),U=O.createFramebuffer(),B=O.createFramebuffer(),rn=new Yb(O),Gt=new hT,jt=new ET(O,ce,ht,Gt,Fe,ot,rn),P=new Gb(E),w=new qv(O),vt=new Ib(O,w),z=new Xb(O,w,rn,vt),tt=new Zb(O,z,w,vt,rn),N=new $b(O,Fe,jt),Z=new Nb(Gt),K=new lT(E,P,ce,Fe,vt,Z),ut=new PT(E,Gt),mt=new fT,$=new yT(ce),Ct=new Pb(E,P,ht,tt,p,c),pt=new bT(E,tt,Fe),St=new IT(O,rn,Fe,ht),q=new Lb(O,ce,rn),et=new qb(O,ce,rn),rn.programs=K.programs,E.capabilities=Fe,E.extensions=ce,E.properties=Gt,E.renderLists=mt,E.shadowMap=pt,E.state=ht,E.info=rn}y!==Qn&&(R=new Kb(y,e.width,e.height,a,s,r));let nt=new $d(E,O);this.xr=nt,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let A=ce.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=ce.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return xt},this.setPixelRatio=function(A){A===void 0||A===xt||(xt=A,this.setSize(wt,Ft,!1))},this.getSize=function(A){return A.set(wt,Ft)},this.setSize=function(A,F,W=!0){if(nt.isPresenting){Xt("WebGLRenderer: Can't change size while VR device is presenting.");return}wt=A,Ft=F,e.width=Math.floor(A*xt),e.height=Math.floor(F*xt),W===!0&&(e.style.width=A+"px",e.style.height=F+"px"),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(wt*xt,Ft*xt).floor()},this.setDrawingBufferSize=function(A,F,W){wt=A,Ft=F,xt=W,e.width=Math.floor(A*W),e.height=Math.floor(F*W),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,A,F)},this.setEffects=function(A){if(y===Qn){Wt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let F=0;F<A.length;F++)if(A[F].isOutputPass===!0){Xt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(ct)},this.getViewport=function(A){return A.copy(zt)},this.setViewport=function(A,F,W,V){A.isVector4?zt.set(A.x,A.y,A.z,A.w):zt.set(A,F,W,V),ht.viewport(ct.copy(zt).multiplyScalar(ve()).round())},this.getScissor=function(A){return A.copy(ne)},this.setScissor=function(A,F,W,V){A.isVector4?ne.set(A.x,A.y,A.z,A.w):ne.set(A,F,W,V),ht.scissor(Tt.copy(ne).multiplyScalar(ve()).round())},this.getScissorTest=function(){return ge},this.setScissorTest=function(A){ht.setScissorTest(ge=A)},this.setOpaqueSort=function(A){Ot=A},this.setTransparentSort=function(A){Ue=A},this.getClearColor=function(A){return A.copy(Ct.getClearColor())},this.setClearColor=function(){Ct.setClearColor(...arguments)},this.getClearAlpha=function(){return Ct.getClearAlpha()},this.setClearAlpha=function(){Ct.setClearAlpha(...arguments)},this.clear=function(A=!0,F=!0,W=!0){let V=0;if(A){let H=!1;if(J!==null){let gt=J.texture.format;H=g.has(gt)}if(H){let gt=J.texture.type,Pt=m.has(gt),_t=Ct.getClearColor(),Et=Ct.getClearAlpha(),Bt=_t.r,Zt=_t.g,de=_t.b;Pt?(x[0]=Bt,x[1]=Zt,x[2]=de,x[3]=Et,O.clearBufferuiv(O.COLOR,0,x)):(S[0]=Bt,S[1]=Zt,S[2]=de,S[3]=Et,O.clearBufferiv(O.COLOR,0,S))}else V|=O.COLOR_BUFFER_BIT}F&&(V|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(V|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&O.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),I=A},this.dispose=function(){e.removeEventListener("webglcontextlost",ie,!1),e.removeEventListener("webglcontextrestored",Nt,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),R!==null&&R.dispose(),Ct.dispose(),mt.dispose(),$.dispose(),jt.dispose(),Gt.dispose(),P.dispose(),tt.dispose(),z.dispose(),vt.dispose(),St.dispose(),K.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",t0),nt.removeEventListener("sessionend",e0),nr.stop()};function ie(A){A.preventDefault(),Id("WebGLRenderer: Context Lost."),L=!0}function Nt(){Id("WebGLRenderer: Context Restored."),L=!1;let A=rn.autoReset,F=pt.enabled,W=pt.autoUpdate,V=pt.needsUpdate,H=pt.type;Yt(),rn.autoReset=A,pt.enabled=F,pt.autoUpdate=W,pt.needsUpdate=V,pt.type=H}function Mt(A){Wt("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function re(A){let F=A.target;F.removeEventListener("dispose",re),dn(F)}function dn(A){wi(A),Gt.remove(A)}function wi(A){let F=Gt.get(A).programs;F!==void 0&&(F.forEach(function(W){K.releaseProgram(W)}),(A.isShaderMaterial||A.isNodeMaterial)&&K.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,W,V,H,gt){F===null&&(F=ae);let Pt=H.isMesh&&H.matrixWorld.determinantAffine()<0,_t=Mx(A,F,W,V,H);ht.setMaterial(V,Pt);let Et=W.index,Bt=1;if(V.wireframe===!0){if(Et=z.getWireframeAttribute(W),Et===void 0)return;Bt=2}let Zt=W.drawRange,de=W.attributes.position,Dt=Zt.start*Bt,le=(Zt.start+Zt.count)*Bt;gt!==null&&(Dt=Math.max(Dt,gt.start*Bt),le=Math.min(le,(gt.start+gt.count)*Bt)),Et!==null?(Dt=Math.max(Dt,0),le=Math.min(le,Et.count)):de!=null&&(Dt=Math.max(Dt,0),le=Math.min(le,de.count));let on=le-Dt;if(on<0||on===1/0)return;vt.setup(H,V,_t,W,Et);let Ve,Oe=q;if(Et!==null&&(Ve=w.get(Et),Oe=et,Oe.setIndex(Ve)),H.isMesh)V.wireframe===!0?(ht.setLineWidth(V.wireframeLinewidth*ve()),Oe.setMode(O.LINES)):Oe.setMode(O.TRIANGLES);else if(H.isLine){let Pn=V.linewidth;Pn===void 0&&(Pn=1),ht.setLineWidth(Pn*ve()),H.isLineSegments?Oe.setMode(O.LINES):H.isLineLoop?Oe.setMode(O.LINE_LOOP):Oe.setMode(O.LINE_STRIP)}else H.isPoints?Oe.setMode(O.POINTS):H.isSprite&&Oe.setMode(O.TRIANGLES);if(H.isBatchedMesh)if(ce.get("WEBGL_multi_draw"))Oe.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Pn=H._multiDrawStarts,It=H._multiDrawCounts,zn=H._multiDrawCount,Me=Et?w.get(Et).bytesPerElement:1,ir=Gt.get(V).currentProgram.getUniforms();for(let In=0;In<zn;In++)ir.setValue(O,"_gl_DrawID",In),Oe.render(Pn[In]/Me,It[In])}else if(H.isInstancedMesh)Oe.renderInstances(Dt,on,H.count);else if(W.isInstancedBufferGeometry){let Pn=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,It=Math.min(W.instanceCount,Pn);Oe.renderInstances(Dt,on,It)}else Oe.render(Dt,on)};function Qm(A,F,W,V){I!==null&&A.isNodeMaterial&&I.setObject(V,A),at===!0&&Z.setState(A,W,!1),A.transparent===!0&&A.side===bn&&A.forceSinglePass===!1?(A.side=_n,A.needsUpdate=!0,Ko(A,F,V),A.side=Ni,A.needsUpdate=!0,Ko(A,F,V),A.side=bn):Ko(A,F,V)}this.compile=function(A,F,W=null){W===null&&(W=A),I!==null&&I.renderStart(A,F,W),T=$.get(W),T.init(F),b.push(T),W.traverseVisible(function(H){H.isLight&&H.layers.test(F.layers)&&(T.pushLight(H),H.castShadow&&T.pushShadow(H))}),A!==W&&A.traverseVisible(function(H){H.isLight&&H.layers.test(F.layers)&&(T.pushLight(H),H.castShadow&&T.pushShadow(H))}),T.setupLights(),I!==null&&I.updateLights(T.state.lightsArray),At=this.localClippingEnabled,at=Z.init(this.clippingPlanes,At),at===!0&&Z.setGlobalState(this.clippingPlanes,F),I!==null&&pt.render(T.state.shadowsArray,W,F);let V=new Set;return A.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let gt=H.material;if(gt)if(Array.isArray(gt))for(let Pt=0;Pt<gt.length;Pt++){let _t=gt[Pt];Qm(_t,W,F,H),V.add(_t)}else Qm(gt,W,F,H),V.add(gt)}),T=b.pop(),I!==null&&I.renderEnd(),V},this.compileAsync=function(A,F,W=null){let V=this.compile(A,F,W);return new Promise(H=>{function gt(){if(V.forEach(function(Pt){let Et=Gt.get(Pt).currentProgram;(Et===void 0||Et.isReady())&&V.delete(Pt)}),V.size===0){H(A);return}setTimeout(gt,10)}ce.get("KHR_parallel_shader_compile")!==null?gt():setTimeout(gt,10)})};let gf=null;function vx(A){gf&&gf(A)}function t0(){nr.stop()}function e0(){nr.start()}let nr=new o_;nr.setAnimationLoop(vx),typeof self<"u"&&nr.setContext(self),this.setAnimationLoop=function(A){gf=A,nt.setAnimationLoop(A),A===null?nr.stop():nr.start()},nt.addEventListener("sessionstart",t0),nt.addEventListener("sessionend",e0),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){Wt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;I!==null&&I.renderStart(A,F);let W=nt.enabled===!0&&nt.isPresenting===!0,V=R!==null&&(J===null||W)&&R.begin(E,J);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(F),F=nt.getCamera()),A.isScene===!0&&A.onBeforeRender(E,A,F,J),T=$.get(A,b.length),T.init(F),T.state.textureUnits=jt.getTextureUnits(),b.push(T),yt.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?dt.setFromArrayCamera(F):Q.setFromProjectionMatrix(yt,_i,F.reversedDepth),At=this.localClippingEnabled,at=Z.init(this.clippingPlanes,At),M=mt.get(A,_.length),M.init(),_.push(M),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let Pt=E.xr.getDepthSensingMesh();Pt!==null&&_f(Pt,F,-1/0,E.sortObjects)}_f(A,F,0,E.sortObjects),M.finish(),I!==null&&I.updateLights(T.state.lightsArray),E.sortObjects===!0&&M.sort(Ot,Ue),fe=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,fe&&Ct.addToRenderList(M,A),this.info.autoReset===!0&&this.info.reset(),at===!0&&Z.beginShadows();let H=T.state.shadowsArray;if(pt.render(H,A,F),at===!0&&Z.endShadows(),(V&&R.hasRenderPass())===!1){let Pt=M.opaque,_t=M.transmissive;if(T.setupLights(),F.isArrayCamera){let Et=F.cameras;if(_t.length>0)for(let Bt=0,Zt=Et.length;Bt<Zt;Bt++){let de=Et[Bt];i0(Pt,_t,A,de)}fe&&Ct.render(A);for(let Bt=0,Zt=Et.length;Bt<Zt;Bt++){let de=Et[Bt];n0(M,A,de,de.viewport)}}else _t.length>0&&i0(Pt,_t,A,F),fe&&Ct.render(A),n0(M,A,F)}J!==null&&k===0&&(jt.updateMultisampleRenderTarget(J),jt.updateRenderTargetMipmap(J)),V&&R.end(E),A.isScene===!0&&A.onAfterRender(E,A,F),vt.resetDefaultState(),X=-1,j=null,b.pop(),b.length>0?(T=b[b.length-1],jt.setTextureUnits(T.state.textureUnits),at===!0&&Z.setGlobalState(E.clippingPlanes,T.state.camera)):T=null,_.pop(),_.length>0?M=_[_.length-1]:M=null,I!==null&&I.renderEnd()};function _f(A,F,W,V){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)W=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLight)T.pushLight(A),A.castShadow&&T.pushShadow(A);else if(A.isSprite){let Pt=F.isArrayCamera?dt:Q;if(!A.frustumCulled||A.intersectsFrustum(Pt)){V&&Ut.setFromMatrixPosition(A.matrixWorld).applyMatrix4(yt);let _t=tt.update(A),Et=A.material;Et.visible&&M.push(A,_t,Et,W,Ut.z,null,F)}}else if(A.isMesh||A.isLine||A.isPoints){let Pt=F.isArrayCamera?dt:Q;if(!A.frustumCulled||A.intersectsFrustum(Pt)){let _t=tt.update(A),Et=A.material;if(V&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Ut.copy(A.boundingSphere.center)):(_t.boundingSphere===null&&_t.computeBoundingSphere(),Ut.copy(_t.boundingSphere.center)),Ut.applyMatrix4(A.matrixWorld).applyMatrix4(yt)),Array.isArray(Et)){let Bt=_t.groups;for(let Zt=0,de=Bt.length;Zt<de;Zt++){let Dt=Bt[Zt],le=Et[Dt.materialIndex];le&&le.visible&&M.push(A,_t,le,W,Ut.z,Dt,F)}}else Et.visible&&M.push(A,_t,Et,W,Ut.z,null,F)}}}let gt=A.children;for(let Pt=0,_t=gt.length;Pt<_t;Pt++)_f(gt[Pt],F,W,V)}function n0(A,F,W,V){let{opaque:H,transmissive:gt,transparent:Pt}=A;T.setupLightsView(W),at===!0&&Z.setGlobalState(E.clippingPlanes,W),V&&ht.viewport(ct.copy(V)),H.length>0&&Bc(H,F,W),gt.length>0&&Bc(gt,F,W),Pt.length>0&&Bc(Pt,F,W),ht.buffers.depth.setTest(!0),ht.buffers.depth.setMask(!0),ht.buffers.color.setMask(!0),ht.setPolygonOffset(!1)}function i0(A,F,W,V){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[V.id]===void 0){let Dt=ce.has("EXT_color_buffer_half_float")||ce.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[V.id]=new ci(1,1,{generateMipmaps:!0,type:Dt?Fi:Qn,minFilter:gr,samples:Math.max(4,Fe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:pe.workingColorSpace})}let gt=T.state.transmissionRenderTarget[V.id],Pt=V.viewport||ct;gt.setSize(Pt.z*E.transmissionResolutionScale,Pt.w*E.transmissionResolutionScale);let _t=E.getRenderTarget(),Et=E.getActiveCubeFace(),Bt=E.getActiveMipmapLevel();E.setRenderTarget(gt),E.getClearColor(Y),lt=E.getClearAlpha(),lt<1&&E.setClearColor(16777215,.5),E.clear(),fe&&Ct.render(W);let Zt=E.toneMapping;E.toneMapping=vi;let de=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),T.setupLightsView(V),at===!0&&Z.setGlobalState(E.clippingPlanes,V),Bc(A,W,V),jt.updateMultisampleRenderTarget(gt),jt.updateRenderTargetMipmap(gt),ce.has("WEBGL_multisampled_render_to_texture")===!1){let Dt=!1;for(let le=0,on=F.length;le<on;le++){let Ve=F[le],{object:Oe,geometry:Pn,material:It,group:zn}=Ve;if(It.side===bn&&Oe.layers.test(V.layers)){let Me=It.side;It.side=_n,It.needsUpdate=!0,s0(Oe,W,V,Pn,It,zn),It.side=Me,It.needsUpdate=!0,Dt=!0}}Dt===!0&&(jt.updateMultisampleRenderTarget(gt),jt.updateRenderTargetMipmap(gt))}E.setRenderTarget(_t,Et,Bt),E.setClearColor(Y,lt),de!==void 0&&(V.viewport=de),E.toneMapping=Zt}function Bc(A,F,W){let V=F.isScene===!0?F.overrideMaterial:null;for(let H=0,gt=A.length;H<gt;H++){let Pt=A[H],{object:_t,geometry:Et,group:Bt}=Pt,Zt=Pt.material;Zt.allowOverride===!0&&V!==null&&(Zt=V),_t.layers.test(W.layers)&&s0(_t,F,W,Et,Zt,Bt)}}function s0(A,F,W,V,H,gt){I!==null&&H.isNodeMaterial&&I.setObject(A,H),A.onBeforeRender(E,F,W,V,H,gt),A.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),H.onBeforeRender(E,F,W,V,A,gt),H.transparent===!0&&H.side===bn&&H.forceSinglePass===!1?(H.side=_n,H.needsUpdate=!0,E.renderBufferDirect(W,F,V,H,A,gt),H.side=Ni,H.needsUpdate=!0,E.renderBufferDirect(W,F,V,H,A,gt),H.side=bn):E.renderBufferDirect(W,F,V,H,A,gt),A.onAfterRender(E,F,W,V,H,gt)}function r0(A){let F=0;for(let W of A)W.texture!==null&&F++;return F}function Ko(A,F,W){F.isScene!==!0&&(F=ae);let V=Gt.get(A),H=T.state.lights,gt=T.state.shadowsArray,Pt=H.state.version,_t=K.getParameters(A,H.state,gt,F,W,T.state.lightProbeGridArray),Et=K.getProgramCacheKey(_t),Bt=V.programs;V.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?F.environment:null,V.fog=F.fog;let Zt=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;V.envMap=P.get(A.envMap||V.environment,Zt),V.envMapRotation=V.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,Bt===void 0&&(A.addEventListener("dispose",re),Bt=new Map,V.programs=Bt,V.programVariants=new Map);let de=Bt.get(Et);if(de!==void 0){if(V.currentProgram===de&&V.lightsStateVersion===Pt)return a0(A,_t),de}else _t.uniforms=K.getUniforms(A),I!==null&&A.isNodeMaterial&&I.build(A,W,_t),A.onBeforeCompile(_t,E),de=K.acquireProgram(_t,Et),Bt.set(Et,de),V.uniforms=_t.uniforms;let Dt=V.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Dt.clippingPlanes=Z.uniform),a0(A,_t),V.needsLights=Tx(A),V.lightsStateVersion=Pt,V.needsLights&&(Dt.ambientLightColor.value=H.state.ambient,Dt.sunLights.value=H.state.sun,Dt.sunLightShadows.value=H.state.sunShadow,Dt.directionalLights.value=H.state.directional,Dt.directionalLightShadows.value=H.state.directionalShadow,Dt.spotLights.value=H.state.spot,Dt.spotLightShadows.value=H.state.spotShadow,Dt.rectAreaLights.value=H.state.rectArea,Dt.ltc_1.value=H.state.rectAreaLTC1,Dt.ltc_2.value=H.state.rectAreaLTC2,Dt.pointLights.value=H.state.point,Dt.pointLightShadows.value=H.state.pointShadow,Dt.hemisphereLights.value=H.state.hemi,Dt.sunShadowMatrix.value=H.state.sunShadowMatrix,Dt.sunShadowCascade.value=H.state.sunShadowCascade,Dt.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Dt.spotLightMatrix.value=H.state.spotLightMatrix,Dt.spotLightMap.value=H.state.spotLightMap,Dt.pointShadowMatrix.value=H.state.pointShadowMatrix),V.numLightProbeGrids=r0(T.state.lightProbeGridArray),V.currentProgram=de,V.uniformsList=null,de}function Sx(A,F,W,V,H){let gt=Gt.get(A),Pt=gt.currentProgram.id+","+V+","+H,_t=gt.programVariants.get(Pt);return _t===void 0?(_t=Ko(A,F,W),gt.programVariants.set(Pt,_t)):(gt.currentProgram=_t,gt.uniformsList=null,gt.outputColorSpace=V,gt.toneMapping=H),_t}function o0(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=yo.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function a0(A,F){let W=Gt.get(A);W.outputColorSpace=F.outputColorSpace,W.batching=F.batching,W.batchingColor=F.batchingColor,W.instancing=F.instancing,W.instancingColor=F.instancingColor,W.instancingMorph=F.instancingMorph,W.skinning=F.skinning,W.morphTargets=F.morphTargets,W.morphNormals=F.morphNormals,W.morphColors=F.morphColors,W.morphTargetsCount=F.morphTargetsCount,W.numClippingPlanes=F.numClippingPlanes,W.numIntersection=F.numClipIntersection,W.vertexAlphas=F.vertexAlphas,W.vertexTangents=F.vertexTangents,W.toneMapping=F.toneMapping}function Mx(A,F,W,V,H){F.isScene!==!0&&(F=ae),jt.resetTextureUnits();let gt=F.fog,Pt=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?F.environment:null,_t=J===null?E.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:pe.workingColorSpace,Et=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,Bt=P.get(V.envMap||Pt,Et),Zt=V.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,de=!!W.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Dt=!!W.morphAttributes.position,le=!!W.morphAttributes.normal,on=!!W.morphAttributes.color,Ve=vi;V.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Ve=E.toneMapping);let Oe=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Pn=Oe!==void 0?Oe.length:0,It=Gt.get(V),zn=T.state.lights;if(at===!0&&(At===!0||A!==j)){let Xe=A===j&&V.id===X;Z.setState(V,A,Xe)}let Me=!1,ir=!1;V.version===It.__version?It.needsLights&&It.lightsStateVersion!==zn.state.version||H.isBatchedMesh&&It.batching===!1||!H.isBatchedMesh&&It.batching===!0||H.isBatchedMesh&&It.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&It.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&It.instancing===!1||!H.isInstancedMesh&&It.instancing===!0||H.isSkinnedMesh&&It.skinning===!1||!H.isSkinnedMesh&&It.skinning===!0||H.isInstancedMesh&&It.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&It.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&It.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&It.instancingMorph===!1&&H.morphTexture!==null||It.envMap!==Bt||V.fog===!0&&It.fog!==gt||It.numClippingPlanes!==void 0&&(It.numClippingPlanes!==Z.numPlanes||It.numIntersection!==Z.numIntersection)||It.vertexAlphas!==Zt||It.vertexTangents!==de||It.morphTargets!==Dt||It.morphNormals!==le||It.morphColors!==on||It.morphTargetsCount!==Pn||It.numLightProbeGrids!==r0(T.state.lightProbeGridArray)?Me=!0:(It.outputColorSpace!==_t||It.toneMapping!==Ve)&&(ir=!0):(Me=!0,It.__version=V.version);let In=It.currentProgram;(Me===!0||ir===!0)&&(In=ir===!0?Sx(V,F,H,_t,Ve):Ko(V,F,H),I&&V.isNodeMaterial&&I.onUpdateProgram(V,In,It));let kc=!1,Is=!1,sr=!1,ye=In.getUniforms(),Mn=It.uniforms;if(ht.useProgram(In.program)&&(kc=!0,Is=!0,sr=!0),V.id!==X&&(X=V.id,Is=!0),kc||j!==A){ht.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),ye.setValue(O,"projectionMatrix",A.projectionMatrix),ye.setValue(O,"viewMatrix",A.matrixWorldInverse);let gn=ye.map.cameraPosition;gn!==void 0&&gn.setValue(O,ee.setFromMatrixPosition(A.matrixWorld)),Fe.logarithmicDepthBuffer&&ye.setValue(O,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&ye.setValue(O,"isOrthographic",A.isOrthographicCamera===!0),j!==A&&(j=A,Is=!0,sr=!0)}if(It.needsLights&&(zn.state.sunShadowMap.length>0&&ye.setValue(O,"sunShadowMap",zn.state.sunShadowMap,jt),zn.state.directionalShadowMap.length>0&&ye.setValue(O,"directionalShadowMap",zn.state.directionalShadowMap,jt),zn.state.spotShadowMap.length>0&&ye.setValue(O,"spotShadowMap",zn.state.spotShadowMap,jt),zn.state.pointShadowMap.length>0&&ye.setValue(O,"pointShadowMap",zn.state.pointShadowMap,jt)),H.isSkinnedMesh){ye.setOptional(O,H,"bindMatrix"),ye.setOptional(O,H,"bindMatrixInverse");let Xe=H.skeleton;Xe&&(Xe.boneTexture===null&&Xe.computeBoneTexture(),ye.setValue(O,"boneTexture",Xe.boneTexture,jt))}H.isBatchedMesh&&(ye.setOptional(O,H,"batchingTexture"),ye.setValue(O,"batchingTexture",H._matricesTexture,jt),ye.setOptional(O,H,"batchingIdTexture"),ye.setValue(O,"batchingIdTexture",H._indirectTexture,jt),ye.setOptional(O,H,"batchingColorTexture"),H._colorsTexture!==null&&ye.setValue(O,"batchingColorTexture",H._colorsTexture,jt));let Ai=W.morphAttributes;if((Ai.position!==void 0||Ai.normal!==void 0||Ai.color!==void 0)&&N.update(H,W,In),(Is||It.receiveShadow!==H.receiveShadow)&&(It.receiveShadow=H.receiveShadow,ye.setValue(O,"receiveShadow",H.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&F.environment!==null&&(Mn.envMapIntensity.value=F.environmentIntensity),Mn.dfgLUT!==void 0&&(Mn.dfgLUT.value=DT()),Is){if(ye.setValue(O,"toneMappingExposure",E.toneMappingExposure),It.needsLights&&bx(Mn,sr),gt&&V.fog===!0&&ut.refreshFogUniforms(Mn,gt),ut.refreshMaterialUniforms(Mn,V,xt,Ft,T.state.transmissionRenderTarget[A.id]),It.needsLights&&It.numLightProbeGrids>0){let Xe=v,gn=0;for(let Gi of T.state.lightProbeGridArray)Gi.texture!==null&&(Xe.textures[gn]=Gi.texture,Xe.min[gn]=Gi.boundingBox.min,Xe.max[gn]=Gi.boundingBox.max,Xe.resolution[gn]=Gi.resolution,Xe.intensity[gn]=Gi.intensity,gn++);for(let Gi in Xe)Xe[Gi].length=gn;Mn.probesSH.value=Xe.textures,Mn.probesMin.value=Xe.min,Mn.probesMax.value=Xe.max,Mn.probesResolution.value=Xe.resolution,Mn.probesIntensity.value=Xe.intensity}yo.upload(O,o0(It),Mn,jt)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(yo.upload(O,o0(It),Mn,jt),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&ye.setValue(O,"center",H.center),ye.setValue(O,"modelViewMatrix",H.modelViewMatrix),ye.setValue(O,"normalMatrix",H.normalMatrix),ye.setValue(O,"modelMatrix",H.matrixWorld),V.uniformsGroups!==void 0){let Xe=V.uniformsGroups;for(let gn=0,Gi=Xe.length;gn<Gi;gn++){let l0=Xe[gn];St.update(l0,In),St.bind(l0,In)}}return In}function bx(A,F){A.ambientLightColor.needsUpdate=F,A.sunLights.needsUpdate=F,A.sunLightShadows.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function Tx(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(A,F,W){let V=Gt.get(A);V.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),Gt.get(A.texture).__webglTexture=F,Gt.get(A.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:W,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,F){let W=Gt.get(A);W.__webglFramebuffer=F,W.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(A,F=0,W=0){J=A,G=F,k=W;let V=null,H=!1,gt=!1;if(A){let _t=Gt.get(A);if(_t.__useDefaultFramebuffer!==void 0){ht.bindFramebuffer(O.FRAMEBUFFER,_t.__webglFramebuffer),ct.copy(A.viewport),Tt.copy(A.scissor),$t=A.scissorTest,ht.viewport(ct),ht.scissor(Tt),ht.setScissorTest($t),X=-1;return}else if(_t.__webglFramebuffer===void 0)jt.setupRenderTarget(A);else if(_t.__hasExternalTextures)jt.rebindTextures(A,Gt.get(A.texture).__webglTexture,Gt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let Zt=A.depthTexture;if(_t.__boundDepthTexture!==Zt){if(Zt!==null&&Gt.has(Zt)&&(A.width!==Zt.image.width||A.height!==Zt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");jt.setupDepthRenderbuffer(A)}}let Et=A.texture;(Et.isData3DTexture||Et.isDataArrayTexture||Et.isCompressedArrayTexture)&&(gt=!0);let Bt=Gt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Bt[F])?V=Bt[F][W]:V=Bt[F],H=!0):A.samples>0&&jt.useMultisampledRTT(A)===!1?V=Gt.get(A).__webglMultisampledFramebuffer:Array.isArray(Bt)?V=Bt[W]:V=Bt,ct.copy(A.viewport),Tt.copy(A.scissor),$t=A.scissorTest}else ct.copy(zt).multiplyScalar(xt).round(),Tt.copy(ne).multiplyScalar(xt).round(),$t=ge;if(W!==0&&(V=D),ht.bindFramebuffer(O.FRAMEBUFFER,V)&&ht.drawBuffers(A,V),ht.viewport(ct),ht.scissor(Tt),ht.setScissorTest($t),H){let _t=Gt.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+F,_t.__webglTexture,W)}else if(gt){let _t=F;for(let Et=0;Et<A.textures.length;Et++){let Bt=Gt.get(A.textures[Et]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Et,Bt.__webglTexture,W,_t)}}else if(A!==null&&W!==0){let _t=Gt.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,_t.__webglTexture,W)}X=-1};function c0(A){let F=Gt.get(A);return(F.__readFormat!==A.format||F.__readType!==A.type)&&(F.__readFormat=A.format,F.__readType=A.type,F.__formatReadable=Fe.textureFormatReadable(A.format),F.__typeReadable=Fe.textureTypeReadable(A.type)),F}this.readRenderTargetPixels=function(A,F,W,V,H,gt,Pt,_t=0){if(!(A&&A.isWebGLRenderTarget)){Wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Et=Gt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Pt!==void 0&&(Et=Et[Pt]),Array.isArray(Et)&&(Et=Et[0]),Et){let Bt=ht.getBoundFramebuffer(O.READ_FRAMEBUFFER);ht.bindFramebuffer(O.READ_FRAMEBUFFER,Et);try{let Zt=A.textures[_t],de=Zt.format,Dt=Zt.type;A.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+_t);let le=c0(Zt);if(le.__formatReadable===!1){Wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(le.__typeReadable===!1){Wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-V&&W>=0&&W<=A.height-H&&O.readPixels(F,W,V,H,ot.convert(de),ot.convert(Dt),gt)}finally{ht.bindFramebuffer(O.READ_FRAMEBUFFER,Bt)}}},this.readRenderTargetPixelsAsync=async function(A,F,W,V,H,gt,Pt,_t=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Et=Gt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Pt!==void 0&&(Et=Et[Pt]),Array.isArray(Et)&&(Et=Et[0]),Et)if(F>=0&&F<=A.width-V&&W>=0&&W<=A.height-H){let Bt=ht.getBoundFramebuffer(O.READ_FRAMEBUFFER);ht.bindFramebuffer(O.READ_FRAMEBUFFER,Et);let Zt=A.textures[_t],de=Zt.format,Dt=Zt.type;A.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+_t);let le=c0(Zt);if(le.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(le.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let on=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,on),O.bufferData(O.PIXEL_PACK_BUFFER,gt.byteLength,O.STREAM_READ),O.readPixels(F,W,V,H,ot.convert(de),ot.convert(Dt),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),ht.bindFramebuffer(O.READ_FRAMEBUFFER,Bt);let Ve=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Rg(O,Ve,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,on),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,gt),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(on),O.deleteSync(Ve),gt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,F=null,W=0){let V=Math.pow(2,-W),H=Math.floor(A.image.width*V),gt=Math.floor(A.image.height*V),Pt=F!==null?F.x:0,_t=F!==null?F.y:0;jt.setTexture2D(A,0),ht.activeTexture(O.TEXTURE0),O.copyTexSubImage2D(O.TEXTURE_2D,W,0,0,Pt,_t,H,gt),ht.unbindTexture()},this.copyTextureToTexture=function(A,F,W=null,V=null,H=0,gt=0){let Pt,_t,Et,Bt,Zt,de,Dt,le,on,Ve=A.isCompressedTexture?A.mipmaps[gt]:A.image;if(W!==null)Pt=W.max.x-W.min.x,_t=W.max.y-W.min.y,Et=W.isBox3?W.max.z-W.min.z:1,Bt=W.min.x,Zt=W.min.y,de=W.isBox3?W.min.z:0;else{let ye=Math.pow(2,-H);Pt=Math.floor(A.width*ye),_t=Math.floor(A.height*ye),A.isDataArrayTexture?Et=Ve.depth:A.isData3DTexture?Et=Math.floor(Ve.depth*ye):Et=1,Bt=0,Zt=0,de=0}V!==null?(Dt=V.x,le=V.y,on=V.z):(Dt=0,le=0,on=0);let Oe=ot.convert(F.format),Pn=ot.convert(F.type),It;F.isData3DTexture?(jt.setTexture3D(F,0),It=O.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(jt.setTexture2DArray(F,0),It=O.TEXTURE_2D_ARRAY):(jt.setTexture2D(F,0),It=O.TEXTURE_2D),ht.activeTexture(O.TEXTURE0),ht.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,F.flipY),ht.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),ht.pixelStorei(O.UNPACK_ALIGNMENT,F.unpackAlignment);let zn=ht.getParameter(O.UNPACK_ROW_LENGTH),Me=ht.getParameter(O.UNPACK_IMAGE_HEIGHT),ir=ht.getParameter(O.UNPACK_SKIP_PIXELS),In=ht.getParameter(O.UNPACK_SKIP_ROWS),kc=ht.getParameter(O.UNPACK_SKIP_IMAGES);ht.pixelStorei(O.UNPACK_ROW_LENGTH,Ve.width),ht.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Ve.height),ht.pixelStorei(O.UNPACK_SKIP_PIXELS,Bt),ht.pixelStorei(O.UNPACK_SKIP_ROWS,Zt),ht.pixelStorei(O.UNPACK_SKIP_IMAGES,de);let Is=A.isDataArrayTexture||A.isData3DTexture,sr=F.isDataArrayTexture||F.isData3DTexture;if(A.isDepthTexture){let ye=Gt.get(A),Mn=Gt.get(F),Ai=Gt.get(ye.__renderTarget),Xe=Gt.get(Mn.__renderTarget);ht.bindFramebuffer(O.READ_FRAMEBUFFER,Ai.__webglFramebuffer),ht.bindFramebuffer(O.DRAW_FRAMEBUFFER,Xe.__webglFramebuffer);for(let gn=0;gn<Et;gn++)Is&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Gt.get(A).__webglTexture,H,de+gn),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Gt.get(F).__webglTexture,gt,on+gn)),O.blitFramebuffer(Bt,Zt,Bt+Pt,Zt+_t,Dt,le,Dt+Pt,le+_t,O.DEPTH_BUFFER_BIT,O.NEAREST);ht.bindFramebuffer(O.READ_FRAMEBUFFER,null),ht.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(H!==0||A.isRenderTargetTexture||Gt.has(A)){let ye=Gt.get(A),Mn=Gt.get(F);ht.bindFramebuffer(O.READ_FRAMEBUFFER,U),ht.bindFramebuffer(O.DRAW_FRAMEBUFFER,B);for(let Ai=0;Ai<Et;Ai++)Is?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,ye.__webglTexture,H,de+Ai):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,ye.__webglTexture,H),sr?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Mn.__webglTexture,gt,on+Ai):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Mn.__webglTexture,gt),H!==0?O.blitFramebuffer(Bt,Zt,Bt+Pt,Zt+_t,Dt,le,Dt+Pt,le+_t,O.COLOR_BUFFER_BIT,O.NEAREST):sr?O.copyTexSubImage3D(It,gt,Dt,le,on+Ai,Bt,Zt,Pt,_t):O.copyTexSubImage2D(It,gt,Dt,le,Bt,Zt,Pt,_t);ht.bindFramebuffer(O.READ_FRAMEBUFFER,null),ht.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else sr?A.isDataTexture||A.isData3DTexture?O.texSubImage3D(It,gt,Dt,le,on,Pt,_t,Et,Oe,Pn,Ve.data):F.isCompressedArrayTexture?O.compressedTexSubImage3D(It,gt,Dt,le,on,Ve.width,Ve.height,Et,Oe,Ve.data):O.texSubImage3D(It,gt,Dt,le,on,Pt,_t,Et,Oe,Pn,Ve):A.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,gt,Dt,le,Pt,_t,Oe,Pn,Ve.data):A.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,gt,Dt,le,Ve.width,Ve.height,Oe,Ve.data):O.texSubImage2D(O.TEXTURE_2D,gt,Dt,le,Pt,_t,Oe,Pn,Ve);ht.pixelStorei(O.UNPACK_ROW_LENGTH,zn),ht.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Me),ht.pixelStorei(O.UNPACK_SKIP_PIXELS,ir),ht.pixelStorei(O.UNPACK_SKIP_ROWS,In),ht.pixelStorei(O.UNPACK_SKIP_IMAGES,kc),gt===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&O.generateMipmap(It),ht.unbindTexture()},this.initRenderTarget=function(A){Gt.get(A).__webglFramebuffer===void 0&&jt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?jt.setTextureCube(A,0):A.isData3DTexture?jt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?jt.setTexture2DArray(A,0):jt.setTexture2D(A,0),ht.unbindTexture()},this.resetState=function(){G=0,k=0,J=null,ht.reset(),vt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=pe._getDrawingBufferColorSpace(t),e.unpackColorSpace=pe._getUnpackColorSpace()}};var Pe=[{id:"green-halt",name:"Green Halt",via:"Long straights. Learn to stop",par:17.5},{id:"long-barrow",name:"Long Barrow",via:"Sideways through the arches",par:23.4},{id:"weir-street",name:"Weir Street",via:"Four cliffs. Burn late",par:28.8},{id:"switchbacks",name:"Switchbacks",via:"U-turns, or windows in the wall",par:31.1},{id:"pier-nineteen",name:"Pier Nineteen",via:"Left, right, or down the middle",par:24},{id:"the-chimney",name:"The Chimney",via:"Up by the ledges, then down",par:21.8},{id:"rootworks",name:"Rootworks",via:"Cave to cave, up and down",par:22.5},{id:"hydro",name:"Hydro",via:"Flat out at one round hole",par:24.5},{id:"rush-hour",name:"Rush Hour",via:"Wait for the trains, then go",par:31.5},{id:"end-of-the-line",name:"End of the Line",via:"All of it, at night",par:40.5}],Zd=i=>[i.par*1.18,i.par*1.55,i.par*2.3],tu=(i,t)=>{let e=Zd(i);return t<=e[0]?3:t<=e[1]?2:t<=e[2]?1:0},bs={top:"#5f9fd8",mid:"#93c4e8",low:"#c3dcea",haze:"#9fb0a4",fog:430,sun:[.75,.95,.35],light:"#fff1d8",power:2.7,amb:"#b9cfe0",ground:"#5c6b45",ambP:1.25,grass:"#1f5a14",grass2:"#4a7a20",rock:"#7a7164",drip:"#c9c5bb",dirt:"#6a4424",stone:"#8d8b86",bed:"#2c2725",water:"#123a48",water2:"#2f6f78",grid:.22,snow:62,green:1},Jd={day:bs,noon:{...bs,top:"#4b8fd0",mid:"#86bde6",low:"#c9dfe6",haze:"#a9b8b0",sun:[-.7,1.1,.25],fog:480,grass:"#28611a",rock:"#746a5c"},fog:{...bs,top:"#8ea2a6",mid:"#a9b8b6",low:"#b9c4bd",haze:"#a3b0a8",fog:190,sun:[.8,.9,-.3],light:"#f3ead6",power:1.9,ambP:1.6,grass:"#33561f",grass2:"#5e7030",rock:"#6f6a5f",water:"#2a3b36",water2:"#5b6f62",snow:90},alpine:{...bs,top:"#2f74c4",mid:"#7ab4e4",low:"#cfe3ee",haze:"#b4c4d0",fog:620,sun:[.85,.8,.5],rock:"#77716c",drip:"#f0f3f5",snow:112,grass:"#2a5f1c",power:3},cave:{...bs,top:"#7fa6b4",mid:"#a5c0be",low:"#cfe0c4",haze:"#aebd96",fog:190,sun:[.55,1,.45],ambP:2.4,amb:"#d3dac0",ground:"#6b5a40",rock:"#5f5548",drip:"#8f8673",dirt:"#3f2a18",grass:"#3a7422",snow:200,moss:1},gold:{...bs,top:"#5b86b4",mid:"#d9b98c",low:"#f3cf94",haze:"#cfa877",fog:400,sun:[.85,.62,.4],light:"#ffcf8c",power:3,amb:"#b8b4c8",ground:"#7a5b3a",ambP:1.15,grass:"#6b6a22",grass2:"#9a7f30",rock:"#96735a",drip:"#e3c9a4",dirt:"#7e4a22",snow:40,green:.75},overcast:{...bs,top:"#7d909c",mid:"#a2b1b7",low:"#bcc6c6",haze:"#96a5a6",fog:380,sun:[-.6,1.2,.45],light:"#eef0ea",power:1.9,ambP:1.7,grass:"#24502a",grass2:"#46683a",rock:"#6b6c6a",water:"#16353c",water2:"#3c6a70"},dusk:{...bs,top:"#39406f",mid:"#b9728a",low:"#f2a06c",haze:"#b5808a",fog:560,sun:[-.8,.62,-.1],light:"#ffa868",power:3.4,amb:"#a5a3d4",ground:"#6d5866",ambP:2.1,grass:"#41652f",grass2:"#80703a",rock:"#84707a",drip:"#c39a92",stone:"#8c8288",water:"#2a2c4c",water2:"#a4657a",snow:58},night:{...bs,top:"#0a1020",mid:"#26304c",low:"#7a3b3a",haze:"#2f3347",fog:360,sun:[.7,.8,-.45],light:"#b6caf2",power:2.3,amb:"#7386b8",ground:"#33364a",ambP:1.5,grass:"#22402c",grass2:"#345036",rock:"#565a68",drip:"#8e97a8",stone:"#787d8c",dirt:"#4a3a34",water:"#0b1626",water2:"#2a4460",grid:.3,snow:70,stars:1}};var NT=i=>(i=(i%1+1)%1,i<.5?i*2:2-i*2),UT=i=>i*i*(3-2*i),Kd=i=>{let t=Math.cos(i),e=Math.sin(i);return[[t,0,-e],[0,1,0],[e,0,t]]};function xr(i,t){if(i.type==="slide"){let e=UT(Math.min(1,Math.max(0,(NT(t/i.period+(i.phase||0))-.5)*(i.snap||1)+.5)));return[{c:i.a.map((n,s)=>n+(i.b[s]-n)*e),q:Kd(i.yaw||0),h:i.size.map(n=>n/2),m:i.mat}]}if(i.type==="spin"){let e=Kd(i.yaw||0),n=[];for(let s=0;s<i.arms;s++){let r=t*i.speed+(i.phase||0)+s*Math.PI*2/i.arms,o=Math.cos(r),a=Math.sin(r),c=i.flat?[o,0,a]:[e[0][0]*o,a,e[0][2]*o],l=i.flat?[0,1,0]:e[2],h=[l[1]*c[2]-l[2]*c[1],l[2]*c[0]-l[0]*c[2],l[0]*c[1]-l[1]*c[0]],u=(i.r0||0)+i.size[0]/2;n.push({c:i.c.map((f,d)=>f+c[d]*u),q:[c,h,l],h:i.size.map(f=>f/2),m:i.mat})}return n}if(i.type==="train"){let e=i.b[0]-i.a[0],n=i.b[1]-i.a[1],s=i.b[2]-i.a[2],r=Math.hypot(e,n,s),o=[e/r,n/r,s/r],a=Math.atan2(o[0],o[2]),c=[],l=r+i.cars*i.len+(i.wait||0),h=(t*i.speed+(i.phase||0)*l)%l;for(let u=0;u<i.cars;u++){let f=h-u*i.len-i.len/2;f<0||f>r||c.push({c:[i.a[0]+o[0]*f,i.a[1]+o[1]*f+i.h/2,i.a[2]+o[2]*f],q:Kd(a),h:[i.w/2,i.h/2,i.len/2-.35],m:u?9:10})}return c}return[]}var Gs=(i,t,e)=>{let n=Math.imul(i,374761393)^Math.imul(t,668265263)^Math.imul(e,1274126177);return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967295},jd=i=>i*i*i*(i*(i*6-15)+10),vr=(i,t,e)=>i+(t-i)*e;function FT(i,t,e){let n=Math.floor(i),s=Math.floor(t),r=Math.floor(e),o=jd(i-n),a=jd(t-s),c=jd(e-r);return vr(vr(vr(Gs(n,s,r),Gs(n+1,s,r),o),vr(Gs(n,s+1,r),Gs(n+1,s+1,r),o),a),vr(vr(Gs(n,s,r+1),Gs(n+1,s,r+1),o),vr(Gs(n,s+1,r+1),Gs(n+1,s+1,r+1),o),a),c)*2-1}function __(i,t,e,n=4){let s=.5,r=0;for(let o=0;o<n;o++)r+=s*FT(i,t,e),i=i*2.03+17.1,t=t*2.03+5.3,e=e*2.03-9.7,s*=.5;return r}var ti=i=>new Jt(i),eu=class{constructor(t){this.canvas=t;let e=this.r=new Jh({canvas:t,antialias:!1,powerPreference:"high-performance",stencil:!1});e.shadowMap.enabled=!0,e.shadowMap.type=dr,e.shadowMap.autoUpdate=!1,e.toneMapping=vi,this.scene=new pa,this.cam=new Nn(70,1,.2,3200),this.u={uTime:{value:0},uMoss:{value:0},uFog:{value:400},uHaze:{value:ti("#fff")},uTop:{value:ti("#fff")},uMid:{value:ti("#fff")},uLow:{value:ti("#fff")},uSun:{value:new C},uGrass:{value:ti("#fff")},uGrass2:{value:ti("#fff")},uRock:{value:ti("#fff")},uDrip:{value:ti("#fff")},uDirt:{value:ti("#fff")},uStone:{value:ti("#fff")},uBed:{value:ti("#fff")},uWater:{value:ti("#fff")},uWater2:{value:ti("#fff")},uGrid:{value:.2},uSnow:{value:60},uGreen:{value:1},uStars:{value:0},uLightC:{value:ti("#fff")}},this.sun=new Ha("#fff",3),this.sun.castShadow=!0,this.scene.add(this.sun,this.sun.target),this.hemi=new Oa("#fff","#555",1),this.scene.add(this.hemi),this.flame=new za("#ff8a30",0,26,1.6),this.scene.add(this.flame),this.mat=this.levelMaterial(),this.level=null,this.movers=[],this.scene.add(this.sky=this.makeSky()),this.lines=372,this.theme="day",addEventListener("resize",()=>this.resize()),this.resize()}resize(){let t=innerWidth,e=innerHeight,n=Math.min(1,this.lines/Math.min(t,e)*(e>t?1.12:1));this.r.setPixelRatio(1),this.r.setSize(Math.round(t*n),Math.round(e*n),!1),this.cam.aspect=t/e,this.baseFov=t>e?68:Math.min(84,66+(e/t-1)*17),this.cam.fov=this.baseFov,this.cam.updateProjectionMatrix()}hazeGLSL(){return`uniform vec3 uHaze,uTop,uMid,uLow,uSun,uLightC; uniform float uFog,uTime,uStars;
    vec3 skyCol(vec3 d){ float h=d.y; vec3 c=mix(uLow,uMid,smoothstep(0.0,0.22,h)); c=mix(c,uTop,smoothstep(0.15,0.75,h)); c=mix(uHaze,c,smoothstep(-0.05,0.09,h)); float s=max(0.,dot(d,uSun)); c+=uLightC*(pow(s,9.)*.13+pow(s,90.)*.2); return c; }
    vec3 haze(vec3 c, vec3 wp){ vec3 v=wp-cameraPosition; float d=length(v); float f=1.-exp(-pow(d/uFog,1.35)); vec3 k=mix(uHaze,skyCol(normalize(vec3(v.x,abs(v.y)*.4,v.z))),.45); return mix(c,k,f); }`}levelMaterial(){let t=new jn({side:bn});return t.onBeforeCompile=e=>{Object.assign(e.uniforms,this.u),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aMat; varying vec3 vW; varying vec3 vN; varying vec4 vM;`).replace("#include <fog_vertex>","vW=(modelMatrix*vec4(position,1.)).xyz; vN=mat3(modelMatrix)*normal; vM=vec4(aMat.x,aMat.yzw/255.);"),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
      varying vec3 vW; varying vec3 vN; varying vec4 vM; ${this.hazeGLSL()}
      uniform vec3 uGrass,uGrass2,uRock,uDrip,uDirt,uStone,uBed,uWater,uWater2; uniform float uGrid,uSnow,uGreen,uMoss;
      float h3(vec3 p){ p=fract(p*vec3(.1031,.11369,.13787)); p+=dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z); }
      float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float ln(float x,float w){ float f=fwidth(x); float d=abs(fract(x-.5)-.5); return (1.-smoothstep(w,w+f*1.1,d))*clamp(1.-f*2.6,0.,1.); }
      vec2 face(vec3 p,vec3 n){ vec3 a=abs(n); return a.y>a.x&&a.y>a.z?p.xz:(a.x>a.z?p.zy:p.xy); }`).replace("#include <color_fragment>",`
      float id=floor(vM.x+.5), ao=vM.w, glow=0.; vec3 gn=normalize(vN); if(!gl_FrontFacing) gn=-gn; vec3 col; vec2 fc=face(vW,gn); float dist=length(vW-cameraPosition);
      float big=n3(vW*.045), mid=n3(vW*.17+7.), fine=n3(vW*vec3(.9,.55,.9));
      float gl=0.;
      if(id<.5){
        float up=gn.y+(mid-.5)*.34+(big-.5)*.2;
        vec3 g=mix(uGrass,uGrass2,smoothstep(.35,.8,big*.7+mid*.35))*(.86+.28*fine);
        vec3 r=uRock*(.72+.4*mid+.16*fine); r*=.9+.16*smoothstep(.45,.55,fract(vW.y*.11+mid*1.4+big));
        float st=n3(vec3(vW.x*.42,vW.y*.045,vW.z*.42)); r=mix(r,uDrip,smoothstep(.54,.7,st+(vW.y-uSnow)*.012)*smoothstep(-34.,12.,vW.y-uSnow+big*24.)*.6);
        float gk=smoothstep(.60,.70,up)*uGreen*(1.-vM.z)*(1.-smoothstep(uSnow-8.,uSnow+30.,vW.y+mid*20.));
        col=mix(r,g,gk);
        float streak=smoothstep(.40,.62,up)*(1.-gk); col=mix(col,g,streak*smoothstep(.45,.6,st)*.75*(1.-vM.z));
        float d=smoothstep(.42,.62,vM.y+(mid-.5)*.5)*(1.-vM.z*.75); col=mix(col,uDirt*(.7+.6*mid),d);
        col*=mix(1.,.8,vM.z);
        // caves: warm rock upstairs, cold rock downstairs, with patches of glowing moss
        if(uMoss>0.){ float hi=smoothstep(20.,52.,vW.y+(big-.5)*10.), cv=vM.z*uMoss; col*=mix(vec3(1.),mix(vec3(.62,1.02,1.12),vec3(1.42,1.02,.66),hi),cv);
          float mo=smoothstep(.66,.74,n3(vW*.075+21.)*.72+fine*.3)*cv; col=mix(col,mix(vec3(.12,.62,.55),vec3(.86,.6,.14),hi),mo*.85); glow=mo*.55; }
        float dr=smoothstep(.42,.6,n3(vec3(fc*.13,3.)));
        gl=max(ln(fc.x*.25,.006),ln(fc.y*.25,.006))*dr;
      } else if(id<4.5){
        vec3 b=id<1.5?uStone:id<2.5?uBed:id<3.5?vec3(.13,.125,.13):uStone*.8;
        float jt=max(ln(fc.x*.2,.008),ln(fc.y*.333,.01));
        col=b*(.8+.3*mid+.12*fine); col*=1.-.25*jt*step(id,1.5);
        if(id<1.5||id>3.5){ float st=n3(vec3(vW.x*.5,vW.y*.06,vW.z*.5)); col*=1.-.34*smoothstep(.52,.75,st)*(1.-abs(gn.y)); }
        gl=max(ln(fc.x*.5,.012),ln(fc.y*.5,.012))*(id>1.5&&id<2.5?.9:.35)*smoothstep(.3,.6,mid);
      } else if(id<5.5){ // water
        float sh=(vM.y*255.-128.)/8.; vec2 p=vW.xz; float w=n3(vec3(p*.16,uTime*.35))+n3(vec3(p*.4+9.,uTime*.6))*.5;
        col=mix(uWater2,uWater,smoothstep(0.,7.,sh+w)); vec3 V=normalize(vW-cameraPosition); float fr=pow(1.-abs(V.y),4.); col=mix(col,skyCol(vec3(V.x,abs(V.y)+.05,V.z)),fr*.55);
        col+=.10*smoothstep(1.02,1.12,w)*vec3(1.);
        float foam=smoothstep(.12,.05,abs(sh-.5-.22*sin(uTime*.9+big*9.)+(mid-.5)*.4))*.5; foam=max(foam,1.-smoothstep(.05,.22,sh)); col=mix(col,mix(uWater,vec3(.86,.9,.88),.8),foam*.8*(1.-.5*uStars)); glow=.35;
      } else if(id<6.5) col=uStone*1.42*(.82+.3*mid)*(1.-.18*fine);
      else if(id<7.5){ float s=step(.5,fract((fc.x+fc.y)*.28)); col=mix(vec3(.09),vec3(.92,.52,.06),s)*(.8+.3*mid); glow=.12; }
      else if(id<8.5) col=vec3(.34,.2,.1)*(.7+.6*mid);
      else if(id<10.5){ col=id<9.5?vec3(.40,.09,.07):vec3(.75,.42,.05); float wy=vM.y; }
      else { col=vec3(1.,.72,.32); glow=2.2; }
      col=mix(col,mix(vec3(.8,.82,.72),uHaze,.3),gl*uGrid*(1.-smoothstep(25.,120.,dist)));
      diffuseColor.rgb=col*mix(.45,1.,ao);`).replace("#include <opaque_fragment>",`outgoingLight+=diffuseColor.rgb*glow; outgoingLight=haze(outgoingLight,vW);
      #include <opaque_fragment>`)},t}makeSky(){let t=new xi({side:_n,depthWrite:!1,uniforms:this.u,vertexShader:"varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:`varying vec3 vD; ${this.hazeGLSL()}
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float s=dot(d,uSun); c=mix(c,mix(uLightC,vec3(1.),.6),smoothstep(.9988,.9991,s));
      if(d.y>.02){ vec2 p=d.xz/(d.y+.12)*1.6+uTime*.004; float n=n2(p)*.55+n2(p*2.1)*.3+n2(p*4.3)*.15; c=mix(c,mix(uLow,vec3(1.),.25),smoothstep(.56,.66,n)*smoothstep(.02,.25,d.y)*.42*(1.-uStars*.7)); }
      if(uStars>.5){ vec2 q=floor(vec2(atan(d.x,d.z)*90.,d.y*110.)); c+=step(.988,h2(q))*smoothstep(.08,.4,d.y)*vec3(.7,.75,.85); }
      gl_FragColor=vec4(c,1.); #include <colorspace_fragment>
      }`.replace("gl_FragColor=vec4(c,1.); #include",`gl_FragColor=vec4(c,1.);
#include`)}),e=new Ge(new Ki(10,32,24),t);return e.frustumCulled=!1,e.renderOrder=10,e}setTheme(t){let e=Jd[t]||Jd.day,n=this.u;this.theme=t,n.uFog.value=e.fog,n.uGrid.value=e.grid,n.uSnow.value=e.snow,n.uGreen.value=e.green,n.uMoss.value=e.moss||0,n.uStars.value=e.stars||0;for(let[s,r]of[["uHaze","haze"],["uTop","top"],["uMid","mid"],["uLow","low"],["uGrass","grass"],["uGrass2","grass2"],["uRock","rock"],["uDrip","drip"],["uDirt","dirt"],["uStone","stone"],["uBed","bed"],["uWater","water"],["uWater2","water2"],["uLightC","light"]])n[s].value.set(e[r]);n.uSun.value.set(...e.sun).normalize(),this.sun.color.set(e.light),this.sun.intensity=e.power,this.hemi.color.set(e.amb),this.hemi.groundColor.set(e.ground),this.hemi.intensity=e.ambP}setLevel(t,e){if(this.level){this.scene.remove(this.level,this.ring),this.level.geometry.dispose(),this.ring.geometry.dispose();for(let m of this.movers)this.scene.remove(m.g)}this.setTheme(t.theme);let n=this.level=new Ge(e,this.mat);n.castShadow=n.receiveShadow=!0,n.frustumCulled=!1,this.scene.add(n),this.scene.add(this.ring=this.makeRing(t));let[s,r]=t.box.map(m=>new C(...m)),o=s.clone().add(r).multiplyScalar(.5),a=this.u.uSun.value,c=this.sun.shadow.camera;this.sun.target.position.copy(o),this.sun.position.copy(o).addScaledVector(a,900),this.sun.target.updateMatrixWorld(),this.sun.updateMatrixWorld();let l=new Ht().lookAt(this.sun.position,o,new C(0,1,0)).setPosition(this.sun.position).invert(),h=new Re,u=e.attributes.position,f=new C;for(let m=0;m<u.count;m+=3)h.expandByPoint(f.fromBufferAttribute(u,m).applyMatrix4(l));Object.assign(c,{left:h.min.x-4,right:h.max.x+4,bottom:h.min.y-4,top:h.max.y+4,near:Math.max(1,-h.max.z-10),far:-h.min.z+10}),c.updateProjectionMatrix();let d=c.right-c.left,p=c.top-c.bottom,y=Math.min(4096,this.r.capabilities.maxTextureSize),g=Math.max(d,p)/y;this.sun.shadow.map?.dispose(),this.sun.shadow.map=null,this.sun.shadow.mapSize.set(Math.max(512,Math.round(d/g)),Math.max(512,Math.round(p/g))),this.sun.shadow.bias=-.0012,this.sun.shadow.normalBias=.35,this.r.shadowMap.needsUpdate=!0,this.movers=(t.movers||[]).map(m=>{let x=m.type==="train"?m.cars:m.arms||1,S=new Ce,v=[];for(let M=0;M<x;M++){let T=m.type==="train"?this.car(m,M===0,M===x-1):new Ge(this.boxGeo(m.size,m.mat??7),this.mat);T.matrixAutoUpdate=!1,S.add(T),v.push(T)}return this.scene.add(S),{m,g:S,parts:v}}),this.updateMovers(0)}boxGeo(t,e,n=0){let s=new yi(...t),r=s.attributes.position.count,o=new Uint8Array(r*4);for(let a=0;a<r;a++)o[a*4]=e,o[a*4+1]=n,o[a*4+3]=255;return s.setAttribute("aMat",new Ye(o,4)),s}car(t,e,n){let s=new Ce,r=(l,h,u)=>{let f=new Ge(this.boxGeo(l,u),this.mat);f.position.set(...h),s.add(f)},o=t.len-.7,a=t.w,c=t.h;r([a,c*.68,o],[0,c*.1,0],e?10:9),r([a*.86,c*.12,o-.6],[0,c*.5-.1,0],3),r([a*.8,c*.2,o-1.4],[0,-c*.38,0],3);for(let l of[-1,1]){r([.08,c*.05,o],[l*(a/2+.03),-c*.05,0],6);for(let h=0;h<5;h++)r([.1,c*.2,o*.12],[l*(a/2+.03),c*.2,(h-2)*o*.18],e?3:11)}if(e){r([a*.8,c*.22,.12],[0,c*.24,o/2+.05],3);for(let l of[-1,1])r([.6,.6,.16],[l*a*.32,-c*.1,o/2+.06],11)}if(n)for(let l of[-1,1])r([.4,.4,.1],[l*a*.32,-c*.1,-o/2-.04],7);return s}updateMovers(t){let e=new C,n=new C,s=new C;for(let r of this.movers){let o=xr(r.m,t);r.parts.forEach(a=>{a.visible=!1}),o.forEach((a,c)=>{let l=c;r.m.type==="train"&&(l=o.length-c>r.parts.length||o[0].m===10?c:r.parts.length-o.length+c);let h=r.parts[l];h&&(h.visible=!0,h.matrix.makeBasis(e.set(...a.q[0]),n.set(...a.q[1]),s.set(...a.q[2])).setPosition(...a.c),h.matrixWorldNeedsUpdate=!0)})}}makeRing(t){let[e,n]=t.box,s=(e[0]+n[0])/2,r=(e[2]+n[2])/2,o=(n[0]-e[0])/2,a=(n[2]-e[2])/2,c=[],l=[],h=[],u=[],f=128,d=[[-14,-.25],[40,.3],[190,.75],[330,1.15],[430,.1]],p=t.path.reduce((x,S)=>x+S[1],0)/t.path.length,y=Math.min(...t.path.map(x=>x[1]));for(let[x,S]of d)for(let v=0;v<f;v++){let M=v/f*6.28319,T=Math.cos(M),_=Math.sin(M),b=Math.pow(Math.pow(Math.abs(T),6)+Math.pow(Math.abs(_),6),-1/6),R=__(T*6+x*.01,2.2,_*6+a*.01,4),E=S<=0?S<0?e[1]:y-20:OT(y,p,.5)+S*(72+R*150);c.push(s+T*b*(o+x),E,r+_*b*(a+x)),l.push(0,0,0),h.push(0,0,0,235)}for(let x=0;x<d.length-1;x++)for(let S=0;S<f;S++){let v=x*f+S,M=x*f+(S+1)%f;u.push(v,v+f,M,M,v+f,M+f)}let g=new nn;g.setAttribute("position",new he(c,3)),g.setIndex(u),g.computeVertexNormals(),g.setAttribute("aMat",new ma(h,4));let m=new Ge(g,this.mat);return m.frustumCulled=!1,m}render(t){this.u.uTime.value=t,this.r.render(this.scene,this.cam)}},OT=(i,t,e)=>i+(t-i)*e;var rt=(i=1,t=-i)=>t+Math.random()*(i-t),BT=new Ht,y_=new ai,kT=new C,zT=new C,VT=new Li,x_=new ai,HT=new C(0,0,1),ec=class{constructor(t,e,n,s){this.n=e,this.cam=s,this.m=new ur(s?new Di(1.2,1.2):new yi(1,1,1),n,e),this.m.frustumCulled=!1,this.m.instanceMatrix.setUsage(Gh),this.m.setColorAt(0,new Jt),this.p=[],t.add(this.m),this.c=new Jt}add(t){this.p.length>=this.n&&this.p.shift(),this.p.push({t:0,vx:0,vy:0,vz:0,drag:0,g:0,r:[rt(3),rt(3),rt(3)],w:[rt(4),rt(4),rt(4)],s1:0,k:1,...t})}update(t){let e=this.p,n=nc.eye,s=0;this.cam&&x_.copy(this.cam.quaternion);for(let r of e){if(r.t+=t,r.t>=r.life||(e[s++]=r,r.t<0))continue;let o=Math.exp(-r.drag*t);r.vx*=o,r.vy=r.vy*o-r.g*t,r.vz*=o,r.x+=r.vx*t,r.y+=r.vy*t,r.z+=r.vz*t,r.floor!==void 0&&r.y<r.floor&&(r.y=r.floor,r.vy*=-.35,r.vx*=.7,r.vz*=.7);for(let a=0;a<3;a++)r.r[a]+=r.w[a]*t}e.length=s;for(let r=0;r<s;r++){let o=e[r],a=Math.max(0,o.t/o.life),c=o.t<0?0:o.s0+(o.s1-o.s0)*Math.pow(a,o.k);o.pop&&(c*=Math.min(1,o.t/o.pop)),o.fade&&a>o.fade&&(c*=1-(a-o.fade)/(1-o.fade));let l=Math.hypot(o.x-n.x,o.y-n.y,o.z-n.z)-c*.5;l<4.5&&(c*=Math.max(0,(l-1.6)/2.9)),this.m.setMatrixAt(r,BT.compose(zT.set(o.x,o.y,o.z),this.cam?y_.setFromAxisAngle(HT,o.r[2]*.12).premultiply(x_):y_.setFromEuler(VT.set(...o.r)),kT.setScalar(Math.max(.001,c))));let h=o.cols,u=a*(h.length-1),f=Math.min(h.length-1,Math.floor(u*1.35+.2));this.m.setColorAt(r,h[f])}this.m.count=s,this.m.instanceMatrix.needsUpdate=!0,this.m.instanceColor&&(this.m.instanceColor.needsUpdate=!0)}},Xs=i=>i.map(t=>new Jt(t)),nu={fire:Xs(["#ffe62e","#ffd42a","#ffb01c","#ff8412","#ff5a12","#ee2e16"]),blue:Xs(["#ffffff","#a8f0ff","#4cc4ff","#2f7dff","#2a3fd0"]),gold:Xs(["#ffffff","#fff6b0","#ffe066","#ffc21f","#b8791a"]),green:Xs(["#f4ff9c","#c8f03c","#8bd81f","#4fae1f","#2c7a2a"])},Sr=Xs(["#f4f4f0","#dcdcd8","#b9bab6"]),GT=Xs(["#8f8c86","#77746e","#5b5853"]),Qd=Xs(["#fff7a0","#ffe23c","#ffb21a"]),nc=class i{static eye=new C;constructor(t,e){this.cam=e,this.fire=new ec(t,640,new wn({fog:!1}),e),this.smoke=new ec(t,420,new jn({transparent:!0,opacity:.78,emissive:"#5a5a58"})),this.solid=new ec(t,160,new jn({emissive:"#2a2826"})),this.stream=[],this.trails=[0,1].map(()=>{let n=new nn;n.setAttribute("position",new Ye(new Float32Array(78),3).setUsage(Gh));let s=new va(n,new ro({color:"#e8eeee",transparent:!0,opacity:.55}));return s.frustumCulled=!1,s.visible=!1,n.setDrawRange(0,5),t.add(s),s}),this.acc=0}clear(){this.fire.p.length=this.smoke.p.length=this.solid.p.length=this.stream.length=0;for(let t of this.trails)t.on=!1}exhaust(t,e,n,s,r,o){this.acc+=o*150;let a=Math.floor(this.acc);this.acc-=a;let c=nu[r]||nu.fire;for(let l=0;l<a;l++){let h=(l+Math.random())/a;this.fire.add({x:t.x+(e.x-t.x)*h,y:t.y+(e.y-t.y)*h,z:t.z+(e.z-t.z)*h,vx:s.x*.74-n.x*10+rt(1.6),vy:s.y*.74-n.y*10+rt(1.6),vz:s.z*.74-n.z*10+rt(1.6),s0:.52*rt(1.15,.8),s1:.12,k:1.6,life:rt(.33,.2),cols:c,drag:1.5})}}burn(t,e){Math.random()<e*26&&this.fire.add({x:t.x+rt(1.3),y:t.y+rt(1,.3),z:t.z+rt(1.6),vy:rt(6,3),vx:rt(1),vz:rt(1),s0:rt(1.5,.7),s1:.1,life:rt(.7,.35),cols:nu.fire}),Math.random()<e*9&&this.smoke.add({x:t.x+rt(1),y:t.y+2.4,z:t.z+rt(1),vx:rt(1,.2),vy:rt(8,5),vz:rt(1),s0:.7,s1:rt(2.6,1.6),k:.6,life:rt(2.6,1.6),fade:.5,cols:Sr,drag:.4})}scorch(t,e){for(let n=0;n<2;n++)this.fire.add({...Ws(t),vx:rt(9),vy:rt(9,1),vz:rt(9),s0:.22,s1:.05,life:rt(.4,.2),cols:Qd,g:18});Math.random()<.4&&this.smoke.add({...Ws(t),vx:rt(3),vy:rt(4,1),vz:rt(3),s0:.3,s1:1.3,life:.7,fade:.5,cols:Sr,drag:2})}puff(t,e=14,n=6,s=1.4,r=2){for(let o=0;o<e;o++)this.smoke.add({x:t.x+rt(.6),y:t.y+rt(.4),z:t.z+rt(.6),vx:rt(n),vy:rt(r+1,0),vz:rt(n),s0:s*.4,s1:s*rt(1.3,.7),k:.4,life:rt(1.4,.7),fade:.55,cols:Sr,drag:2.6})}launch(t){for(let e=0;e<26;e++){let n=rt(Math.PI),s=rt(17,7);this.smoke.add({x:t.x+Math.cos(n),y:t.y+rt(.2),z:t.z+Math.sin(n),vx:Math.cos(n)*s,vy:rt(1.6,.2),vz:Math.sin(n)*s,s0:.4,s1:rt(1.3,.7),k:.4,life:rt(1.1,.5),fade:.5,cols:Sr,drag:2.6})}for(let e=0;e<26;e++){let n=rt(Math.PI),s=rt(24,9);this.fire.add({...Ws(t),vx:Math.cos(n)*s,vy:rt(7,1),vz:Math.sin(n)*s,s0:rt(.3,.14),s1:.05,life:rt(.6,.25),cols:Qd,g:16,drag:1.4})}}bump(t,e){for(let n=0;n<9;n++)this.fire.add({...Ws(t),vx:e.x*7+rt(9),vy:e.y*7+rt(9),vz:e.z*7+rt(9),s0:.2,s1:.05,life:rt(.45,.2),cols:Qd,g:20})}boom(t,e,n){let s=e?1:.55;for(let r=0;r<26*s+8;r++)this.fire.add({x:t.x+rt(1.6),y:t.y+rt(1.6,-.5),z:t.z+rt(1.6),vx:rt(22)*s,vy:rt(24,-3)*s,vz:rt(22)*s,s0:rt(5.4,2)*s,s1:.4,k:1.7,life:rt(.95,.4),cols:nu.fire,drag:3.4,pop:.05});for(let r=0;r<34*s;r++)this.solid.add({...Ws(t),vx:rt(26),vy:rt(30,6),vz:rt(26),s0:rt(.75,.2),s1:.3,life:rt(2.4,1.1),fade:.8,cols:GT,g:30,floor:n});for(let r=0;r<22*s;r++)this.smoke.add({x:t.x+rt(2),y:t.y+rt(2,0),z:t.z+rt(2),vx:rt(12),vy:rt(13,1),vz:rt(12),t:rt(-.12,-.42),s0:.6,s1:rt(4,1.8)*s,k:.45,life:rt(2.2,1),fade:.5,cols:Sr,drag:1.9});for(let r=0;r<(e?9:4);r++)this.stream.push({x:t.x,y:t.y,z:t.z,vx:rt(30),vy:rt(38,14),vz:rt(30),t:0,life:rt(1.1,.6),a:0})}confetti(t){for(let e=0;e<26;e++)this.fire.add({...Ws(t),vx:rt(3),vy:rt(6,2.5),vz:rt(3),s0:.09,s1:.09,life:rt(1.8,1),cols:Xs([["#ff5a4a"],["#ffd23c"],["#57c7ff"],["#7be06a"],["#ffffff"]][e%5]),g:5,drag:1.6})}cig(t,e=1){this.smoke.add({...Ws(t),vx:rt(.12),vy:rt(.7,.4),vz:rt(.12),s0:.05*e,s1:rt(.3,.16)*e,k:.6,life:rt(1.5,.9),fade:.4,cols:Sr})}tips(t,e){this.trails.forEach((n,s)=>{let r=n.geometry.attributes.position,o=r.array,a=t[s];if(e?n.k=1:n.k=(n.k||0)-.06,n.visible=n.k>0,n.material.opacity=.55*Math.max(0,n.k),n.on)o.copyWithin(3,0,75);else for(let c=0;c<26;c++)o.set([a.x,a.y,a.z],c*3);o.set([a.x,a.y,a.z],0),n.on=n.visible,r.needsUpdate=!0})}update(t){i.eye.copy(this.cam.position);for(let e of this.stream)for(e.t+=t,e.vy-=26*t,e.x+=e.vx*t,e.y+=e.vy*t,e.z+=e.vz*t,e.a+=t*45;e.a>1;)e.a--,this.smoke.add({...Ws(e),vx:rt(.6),vy:rt(.6),vz:rt(.6),s0:.75,s1:.2,life:1,cols:Sr});this.stream=this.stream.filter(e=>e.t<e.life),this.fire.update(t),this.smoke.update(t),this.solid.update(t)}},Ws=i=>({x:i.x,y:i.y,z:i.z});var se=(i,t={})=>new jn({color:i,...t}),Rt=(i,t,e=0,n=0,s=0)=>{let r=new Ge(i,t);return r.position.set(e,n,s),r},Ze=(i,t,e)=>new yi(i,t,e),ln=(i,t,e,n=10)=>new vs(i,t,e,n),tn=.37,Ie=(i,t,e,n,s,r)=>{i.fillStyle=t,i.fillRect(e,n,s,r)},v_=(i,t,e,n,s,r=2)=>{let o=7;i.fillStyle=n;for(let a=0;a<s;a++){o=o*16807%2147483647;let c=o%t;o=o*16807%2147483647,i.fillRect(c,o%e,r,r)}},Mo=[{id:"standard",name:"Service Grey",price:0,note:"As issued.",nose:"#454950",fin:"#a39f98",paint(i,t,e){Ie(i,"#918c85",0,0,t,e),v_(i,t,e,"#86817a",130,3),Ie(i,"#8f3a2c",0,e*.13,t,5),Ie(i,"#5e5a55",0,e*.62,t,2),Ie(i,"#d9d4c6",t*.7,e*.3,7,34),Ie(i,"#d9d4c6",t*.7+11,e*.3,3,34)}},{id:"cone",name:"Road Works",price:120,note:"Expect delays.",nose:"#ff6a1c",fin:"#ff6a1c",paint(i,t,e){Ie(i,"#f8641a",0,0,t,e),Ie(i,"#f3efe4",0,e*.16,t,e*.17),Ie(i,"#f3efe4",0,e*.52,t,e*.17),v_(i,t,e,"#d9510f",70,3)},extra(i){i.add(Rt(Ze(1.25,.12,1.25),se("#e2560f"),0,-1.38,0))}},{id:"pencil",name:"HB",price:220,note:"Makes its point.",nose:"#e2bd86",fin:"#d98a94",noseTip:"#2b2b2e",sides:6,paint(i,t,e){for(let n=0;n<6;n++)Ie(i,n%2?"#f0b71d":"#d99b12",n*t/6,0,t/6+1,e);Ie(i,"#2f2a22",t*.7,e*.14,6,e*.3),Ie(i,"#9aa0a3",0,e*.82,t,e*.09);for(let n=0;n<3;n++)Ie(i,"#6f7578",0,e*(.835+n*.025),t,2);Ie(i,"#e08d98",0,e*.91,t,e*.1)}},{id:"carrot",name:"Root Vegetable",price:300,note:"Good for the eyes.",nose:"#f27a1a",fin:"#4f9a2c",flame:"green",paint(i,t,e){Ie(i,"#ee7418",0,0,t,e);let n=5;for(let s=0;s<26;s++){n=n*16807%2147483647;let r=n%e;n=n*16807%2147483647,Ie(i,"#c4560c",n%t,r,12+n%20,2)}},extra(i){for(let t=0;t<9;t++){let e=t/9*6.283,n=Rt(new Ji(.1,.85,4),se(t%2?"#3f8a24":"#67b53a"),Math.cos(e)*.36,-1.35,Math.sin(e)*.36);n.rotation.set(Math.sin(e)*2.3,0,-Math.cos(e)*2.3),i.add(n)}}},{id:"bee",name:"Worker Bee",price:420,note:"Union member.",nose:"#23201c",fin:"#23201c",paint(i,t,e){Ie(i,"#f5b920",0,0,t,e);for(let n=0;n<4;n++)Ie(i,"#23201c",0,e*(.2+n*.2),t,e*.1)},extra(i){let t=se("#dcebf0",{transparent:!0,opacity:.72,side:bn});i.wings=[-1,1].map(e=>{let n=new Ce;n.position.set(e*.3,.45,-.18);let s=Rt(new Os(.62,9),t,e*.6,.12,0);return s.scale.set(1,.55,1),n.add(s),i.add(n),n});for(let e of[-1,1]){let n=Rt(ln(.02,.02,.5,4),se("#23201c"),e*.17,1.78,0);n.rotation.z=-e*.5,i.add(n,Rt(new Ki(.06,6,5),se("#23201c"),e*.29,2,0))}}},{id:"shark",name:"Loan Shark",price:600,note:"Terms apply.",nose:"#5e7f95",fin:"#4d6b80",flame:"blue",paint(i,t,e){Ie(i,"#5e7f95",0,0,t,e),Ie(i,"#dfe5e4",t*.6,0,t*.3,e),Ie(i,"#7a1f24",t*.64,e*.13,t*.22,e*.1);for(let n=0;n<7;n++){i.fillStyle="#fff";for(let[s,r]of[[.13,1],[.23,-1]])i.beginPath(),i.moveTo(t*.64+n*t*.0315,e*s),i.lineTo(t*.64+(n+1)*t*.0315,e*s),i.lineTo(t*.64+(n+.5)*t*.0315,e*(s+r*.04)),i.fill()}for(let n of[.6,.88])Ie(i,"#fff",t*n,e*.04,8,9),Ie(i,"#101418",t*n+2,e*.055,5,6);for(let n=0;n<3;n++)for(let s of[.52,.93])Ie(i,"#3a5264",t*s,e*(.3+n*.035),8,3)},extra(i){let t=new co;t.moveTo(0,-.5),t.lineTo(0,.45),t.lineTo(-.62,-.5);let e=Rt(new Da(t,{depth:.08,bevelEnabled:!1}),se("#4d6b80"),.04,.15,-tn+.05);e.rotation.y=-Math.PI/2,i.add(e)}},{id:"cow",name:"Holstein",price:800,note:"Free range.",nose:"#e8a9a0",fin:"#f1eee6",paint(i,t,e){Ie(i,"#f1eee6",0,0,t,e),i.fillStyle="#26221f";for(let[n,s,r,o]of[[.1,.2,13,20],[.35,.45,16,26],[.62,.22,11,15],[.8,.5,14,22],[.68,.78,15,14],[.12,.75,13,16],[.95,.12,10,12]])i.beginPath(),i.ellipse(n*t,s*e,r,o,n*7,0,7),i.ellipse(n*t+r*.7,s*e+o*.5,r*.6,o*.5,0,0,7),i.fill()},extra(i){for(let t of[-1,1]){let e=Rt(new Ji(.07,.3,5),se("#d8c7a0"),t*.3,1.45,0);e.rotation.z=-t*.7;let n=Rt(Ze(.34,.14,.07),se("#26221f"),t*.5,1.2,0);n.rotation.z=-t*.3,i.add(e,n)}i.add(Rt(ln(.1,.14,.18,6),se("#d9a53a"),0,.62,tn+.1))}},{id:"gold",name:"Employee of the Month",price:1500,note:"Heavier than it looks.",nose:"#fff0a8",fin:"#e0a92a",flame:"gold",glow:"#6b4a08",paint(i,t,e){Ie(i,"#e9b431",0,0,t,e);for(let n=0;n<6;n++)Ie(i,n%2?"#ffe07a":"#c98f1c",(n*.17+.03)*t,0,t*.05,e);Ie(i,"#8f6410",0,e*.14,t,3),Ie(i,"#8f6410",0,e*.8,t,3)},extra(i){let t=se("#e0a92a",{emissive:"#5a3c05"});i.add(Rt(new ho(.34,.05,5,12),t,0,1.16,0).rotateX(Math.PI/2));for(let e=0;e<5;e++){let n=e/5*6.283;i.add(Rt(new Ji(.08,.26,4),t,Math.cos(n)*.35,1.32,Math.sin(n)*.35))}}}],tp=i=>Mo.find(t=>t.id===i)||Mo[0],iu=class{constructor(t,e){this.side=t,this.g=new Ce,e.add(this.g),this.seg=[];let n=new jn({color:"#131214"});for(let a=0;a<10;a++){let c=Rt(ln(.045,.045,1,5),n);this.seg.push(c),this.g.add(c)}let s=se("#f4f1e8",{emissive:"#3b3a36"}),r=this.hand=new Ce;r.add(Rt(new Ki(.135,8,6),s)),r.children[0].scale.set(1,1.1,.75),this.fingers=[-1,0,1].map(a=>{let c=Rt(new oo(.043,.12,2,5),s,a*.075,.17,0);return c.rotation.z=-a*.22,r.add(c),c});let o=Rt(new oo(.043,.09,2,5),s,-t*.15,.05,.03);o.rotation.z=t*.95,r.add(o),r.add(Rt(ln(.12,.1,.07,8),s,0,-.13,0)),this.g.add(r),this.p=new C,this.a=new C(t*tn*.95,.05,.06),this.g.visible=!1,this.k=0}fist(t){this.fingers.forEach(e=>{e.position.y=.17-t*.09,e.position.z=t*.08,e.scale.y=1-t*.35})}pose(t,e=[0,0,0],n=.35,s=1){if(this.g.visible=s>.02,!this.g.visible)return;let r=this.a,o=this.p.set(r.x+(t[0]-r.x)*s,r.y+(t[1]-r.y)*s,r.z+(t[2]-r.z)*s);this.hand.position.copy(o),this.hand.rotation.set(...e),this.hand.scale.setScalar(Math.min(1,s*1.6));let a=WT.set((r.x+o.x)/2+this.side*n*.8,(r.y+o.y)/2-n,(r.z+o.z)/2+n*.35);ic.copy(r);let c=XT.set(0,-.15,0).applyEuler(this.hand.rotation).add(o);this.seg.forEach((l,h)=>{let u=(h+1)/10,f=1-u;Mr.set(f*f*r.x+2*f*u*a.x+u*u*c.x,f*f*r.y+2*f*u*a.y+u*u*c.y,f*f*r.z+2*f*u*a.z+u*u*c.z);let d=ic.distanceTo(Mr);l.position.copy(ic).add(Mr).multiplyScalar(.5),l.scale.set(1,d*1.12,1),l.quaternion.setFromUnitVectors(qT,So.copy(Mr).sub(ic).normalize()),ic.copy(Mr)})}},WT=new C,ic=new C,Mr=new C,So=new C,XT=new C,qT=new C(0,1,0),vn=(i,t,e)=>(e=Math.max(0,Math.min(1,(e-i)/(t-i))),e*e*(3-2*e)),T_=(i,t,e)=>i.map((n,s)=>n+(t[s]-n)*e),S_=(i,t)=>{let e=0;for(;e<i.length-1&&i[e+1][0]<=t;)e++;let n=i[e],s=i[Math.min(e+1,i.length-1)];return n===s?n.slice(1):T_(n.slice(1),s.slice(1),vn(n[0],s[0],t))},qs=(i,t,e=.28)=>Math.min(vn(0,e,i),1-vn(t-e,t,i)),Ts=[{id:"smoke",name:"Last Smoke",price:0,len:8.6,note:"One for the road.",cue:[[.75,"lighter",.8],[2.05,"exhale",.5],[5.5,"exhale",.55],[7.7,"toss",.35]],play(i,t){let e=[-.02,.62,tn+.16],n=[-1.02,.16,.1];t.L.fist(.8),t.R.fist(1);let s=S_([[0,-.5,0,.3],[.45,...e],[1.75,...e],[2.25,...n],[4.2,...n],[4.7,...e],[5.25,...e],[5.75,...n],[7.35,...n],[7.55,-.85,.75,.5],[7.78,-1.35,.35,.1],[8.6,-.7,-.25,.1]],i),r=i<1.95||i>4.45&&i<5.5?1:0;t.L.pose(s,[0,0,r?-1.1:.5],.22,qs(i,8.6)),t.R.pose(S_([[0,.5,0,.3],[.55,.2,.42,tn+.26],[1.6,.2,.42,tn+.26],[2,.55,-.1,.2]],i),[0,0,.9],.3,qs(i,2.1,.25));let o=t.prop.cig;o.visible=i>.15&&i<7.74,o.position.set(s[0]+(r?.1:-.12),s[1]+.14,s[2]+.05),o.rotation.set(0,0,r?-.75:.95),t.prop.lighter.visible=i>.25&&i<1.8,t.prop.lighter.position.copy(t.R.p).add(So.set(-.05,.12,.06));let a=Math.max(vn(.7,.85,i)*(1-vn(1.5,1.8,i))*1,vn(4.7,4.95,i)*(1-vn(5.2,5.5,i))*.5);if(t.glow(a,[0,.62,tn+.12]),t.prop.fire.visible=i>.75&&i<1.55,t.prop.fire.position.copy(t.prop.lighter.position).add(So.set(0,.17+Math.sin(i*60)*.015,0)),(i>2.1&&i<3.1||i>5.55&&i<6.6)&&t.every(.09)&&t.puff([.08,.7,tn+.1],1.5),o.visible&&i>1.2&&t.every(.2,1)&&t.puff([o.position.x-(r?-.1:.12),o.position.y+.1,o.position.z],.55),i>7.74&&i<8.5){let c=i-7.74;o.visible=!0,o.position.set(-1.4-c*3.4,.6+c*2-c*c*9,.1+c*1.2),o.rotation.z=c*22}t.lean(vn(4.7,5.1,i)*(1-vn(5.3,5.9,i))*-.05,0)}},{id:"wave",name:"Cheerio",price:0,len:2.6,note:"Manners cost nothing.",cue:[[.12,"cloth",.35]],play(i,t){let e=qs(i,2.6),n=Math.sin(i*13);t.L.fist(0),t.R.fist(1),t.L.pose([-.92+n*.13,1.08,.12],[0,0,.1-n*.5],-.12,e),t.R.pose([.5,-.32,.12],[0,0,2.2],.12,e),t.lean(0,n*.045*e)}},{id:"coffee",name:"Tea Break",price:160,len:6.2,note:"Contractually obliged.",cue:[[1.25,"sip",.7],[3.35,"sip",.6],[4.35,"exhale",.4]],play(i,t){let e=[.34,.05,tn+.3],n=[.06,.56,tn+.3],s=vn(.8,1.2,i)*(1-vn(2,2.4,i))+vn(2.9,3.3,i)*(1-vn(3.95,4.3,i)),r=T_(e,n,s),o=qs(i,6.2);t.R.fist(.9),t.L.fist(.6),t.R.pose([r[0]+.2,r[1],r[2]],[0,0,.6+s*.4],.32,o),t.L.pose([r[0]-.2,r[1]-.14,r[2]],[0,0,-1.2],.28,o);let a=t.prop.mug;a.visible=o>.5,a.position.set(...r),a.rotation.set(0,0,s*.55),t.lean(-s*.1,0),t.every(.17)&&t.puff([r[0],r[1]+.22,r[2]],.8)}},{id:"clap",name:"Slow Clap",price:240,len:4.6,note:"Well. Done.",cue:[[.7,"clap",.8],[1.4,"clap",.8],[2.1,"clap",.8],[2.8,"clap",.85],[3.5,"clap",.9]],play(i,t){let e=qs(i,4.6),n=i%.7/.7,s=i>.35&&i<3.75?Math.pow(Math.abs(Math.sin(n*Math.PI)),.7)*.62:.62*Math.min(1,Math.abs(i-.7)*2);for(let[r,o]of[[t.L,-1],[t.R,1]])r.fist(0),r.pose([o*(.075+s),.42,tn+.34],[0,o*1.35,-o*.25],.3,e);t.lean(-.03,0),t.hop(n<.12&&i>.6&&i<3.6?.03:0)}},{id:"guitar",name:"Air Guitar Hero",price:380,len:5,note:"Not actually air.",cue:[[.45,"guitar",.85]],play(i,t){let e=qs(i,5),n=Math.min(i,3.6)*11.74,s=Math.sin(n),r=t.prop.guitar;r.visible=e>.4,r.position.set(.02,.02,tn+.2),r.rotation.set(0,0,.42+Math.sin(i*3)*.1),r.scale.setScalar(Math.min(1,e*1.5)),t.L.fist(.7),t.R.fist(.7);let o=r.rotation.z;t.R.pose([.3*Math.cos(o)*-1+.05,-.12+s*.17,tn+.42],[0,0,1.4+s*.3],.35,e),t.L.pose([Math.cos(o)*(.72+Math.sin(i*4)*.12),Math.sin(o)*.85+.08,tn+.34],[0,0,-.4],.25,e),t.lean(-.1+Math.sin(n*.5)*.16,Math.sin(i*5.7)*.12),t.hop(Math.abs(Math.sin(n*.5))*.1*e)}},{id:"nap",name:"Quiet Carriage",price:520,len:6.6,note:"Wake me at the terminus.",cue:[[.9,"snore",.75],[5.75,"thud",.3]],play(i,t){let e=qs(i,6.6),n=vn(.2,1.2,i)*(1-vn(5.55,5.8,i)),s=Math.sin(i*2.4);t.prop.cap.visible=e>.4,t.prop.cap.position.y=1.32,t.L.fist(.5),t.R.fist(.5),t.L.pose([-.12,.14+s*.03,tn+.12],[0,0,-1.3],.32,e),t.R.pose([.13,.06+s*.03,tn+.18],[0,0,1.3],.32,e),t.lean(s*.03*n,.3*n+s*.035*n),t.squash(1+s*.025*n),i>5.75&&i<6.1&&t.hop(Math.sin((i-5.75)/.35*Math.PI)*.3),t.zed(n>.7?i:-1)}},{id:"party",name:"Leaving Do",price:700,len:4.4,note:"There was cake.",cue:[[.75,"party",.7],[2.25,"party",.8]],play(i,t){let e=qs(i,4.4),n=vn(.7,.82,i)*(1-vn(1.5,1.75,i)),s=vn(2.2,2.32,i)*(1-vn(3,3.25,i)),r=Math.max(n,s),o=i*9;t.prop.hat.visible=e>.35,t.prop.hat.position.y=1.72;let a=t.prop.horn;a.visible=e>.5,a.position.set(.02,.56,tn+.06),t.roll.scale.set(1,1,.15+r*1.15+Math.sin(i*70)*.03*r),t.R.fist(.9),t.L.fist(0),t.R.pose([.12,.5,tn+.18],[0,0,.9],.34,e),t.L.pose([-.9,.95+Math.sin(o)*.2,.1],[0,0,.2+Math.sin(o)*.3],-.1,e),t.hop(Math.abs(Math.sin(o*.5))*.16*e),t.lean(0,Math.sin(o*.5)*.12),(t.once(.76,i)||t.once(2.26,i))&&t.confetti([0,1.4,.6])}}],ep=i=>Ts.find(t=>t.id===i),bo=class{constructor(t,e={}){this.hooks=e,this.root=new Ce,this.body=new Ce,this.root.add(this.body),t.add(this.root),this.X=new C(1,0,0);let n=this.pivot=this.body;this.hull=new Ce,n.add(this.hull),this.nozzle=Rt(ln(.2,.3,.3,10),se("#1a1918"),0,-1.42,0),n.add(this.nozzle),this.finMat=se("#8b8781",{emissive:"#ffd21a",emissiveIntensity:0});let s=Ze(.07,.62,.42);for(let a=0;a<4;a++){let c=new Ce;c.rotation.y=a*Math.PI/2+Math.PI/4,c.add(Rt(Ze(.09,.66,.44),this.finMat,0,-1.12,.5)),c.children[0].rotation.x=0,n.add(c)}this.arms=new Ce,n.add(this.arms),this.L=new iu(-1,this.arms),this.R=new iu(1,this.arms);let r=document.createElement("canvas");r.width=r.height=32;let o=r.getContext("2d");[["#ff8a1e",15],["#ffb52a",12],["#ffe04a",8],["#fffbe0",4]].forEach(([a,c])=>{o.fillStyle=a,o.beginPath(),o.ellipse(16,16,c*.62,c,0,0,7),o.fill()}),this.halo=new Ge(new Di(1,1.35),new wn({map:b_(r),transparent:!0,depthWrite:!1})),this.halo.visible=!1,n.add(this.halo),this.props(),this.setSkin("standard"),this.emote=null,this.t=0,this.tm=[0,0]}props(){let t=this.prop={},e=(f,d)=>(d.visible=!1,this.arms.add(d),t[f]=d,d);e("cig",new Ce).add(Rt(ln(.032,.032,.24,6),se("#f4efe2",{emissive:"#55524a"})),Rt(ln(.034,.034,.08,6),se("#c97a34"),0,-.15,0),Rt(ln(.034,.034,.045,6),new wn({color:"#ff4a1c"}),0,.135,0)),e("lighter",Rt(Ze(.11,.19,.07),se("#b3261e",{emissive:"#3a0906"}))),e("fire",Rt(Ze(.06,.13,.06),new wn({color:"#fff3a0"}))),e("mug",new Ce).add(Rt(ln(.16,.14,.29,10),se("#efe9dc",{emissive:"#33312c"})),Rt(ln(.135,.135,.02,10),se("#3b2212"),0,.14,0),Rt(ln(.163,.158,.06,10),se("#b3261e"),0,.03,0),Rt(new ho(.085,.024,5,8),se("#efe9dc"),.19,0,0));let r=e("guitar",new Ce),o=se("#c22a1f",{emissive:"#2a0604"});r.add(Rt(Ze(.5,.42,.09),o,-.25,0,0),Rt(Ze(.2,.62,.085),o,-.38,0,0),Rt(Ze(.18,.16,.088),o,.06,.18,0),Rt(Ze(.18,.13,.088),o,.03,-.19,0),Rt(Ze(.95,.075,.07),se("#3a2416"),.5,0,.03),Rt(Ze(.22,.15,.06),se("#17130f"),1.05,.02,.02),Rt(Ze(.05,.24,.03),se("#e8e2d2"),-.2,0,.06),Rt(Ze(.05,.24,.03),se("#e8e2d2"),-.05,0,.06));let a=e("cap",new Ce),c=se("#3a59a8");a.add(Rt(ln(.3,.38,.14,10),se("#f1ede2")),Rt(ln(.16,.31,.4,10),c,0,.26,0));let l=Rt(ln(.05,.16,.42,8),c,.18,.5,0);l.rotation.z=-1.1,a.add(l,Rt(new Ki(.1,7,5),se("#f1ede2"),.42,.58,0));let h=e("hat",new Ce);h.add(Rt(new Ji(.27,.62,10),se("#d8362c")),Rt(new Ki(.085,6,5),se("#ffd23c"),0,.33,0));for(let f=0;f<2;f++)h.add(Rt(ln(.12+f*.09,.15+f*.09,.06,10),se("#ffd23c"),0,.02-f*.2,0));h.rotation.z=-.12;let u=e("horn",new Ce);u.add(Rt(ln(.03,.05,.16,6).rotateX(Math.PI/2),se("#ffd23c"),0,0,.06)),this.roll=new Ce,this.roll.position.z=.14;for(let f=0;f<6;f++)this.roll.add(Rt(Ze(.13,.05,.13),se(f%2?"#f4f1e8":"#d8362c"),0,0,.07+f*.13));u.add(this.roll),u.rotation.set(.1,-.75,0),this.zs=[0,1,2].map(()=>{let f=new Ce,d=new wn({color:"#f4f1e8"});f.add(Rt(Ze(.26,.055,.03),d,0,.13,0),Rt(Ze(.26,.055,.03),d,0,-.13,0));let p=Rt(Ze(.31,.055,.03),d);return p.rotation.z=.78,f.add(p),f.visible=!1,this.arms.add(f),f})}setSkin(t){let e=tp(t);this.skin=e,this.hull.traverse(a=>{a.geometry?.dispose(),a.material?.map?.dispose(),a.material?.dispose?.()}),this.hull.clear(),this.hull.wings=null;let n=document.createElement("canvas");n.width=128,n.height=192,e.paint(n.getContext("2d"),128,192);let s=e.sides||12,r=e.glow||"#000000",o=Rt(new vs(tn,tn,2.42,s,1,!0),new jn({map:b_(n),emissive:r}),0,-.13,0);if(o.rotation.y=Math.PI/2,this.hull.add(o),this.hull.add(Rt(new Os(tn,s).rotateX(Math.PI/2),se("#2a2826"),0,-1.34,0)),e.noseTip)this.hull.add(Rt(new Ji(tn,.78,s),se(e.nose),0,1.47,0),Rt(new Ji(.115,.24,s),se(e.noseTip),0,1.76,0));else{let a=[];for(let c=0;c<=6;c++){let l=c/6*Math.PI/2;a.push(new it(Math.max(.001,Math.cos(l)*tn),Math.sin(l)*.62))}this.hull.add(Rt(new Na(a,s),se(e.nose,{emissive:r}),0,1.08,0))}e.extra?.(this.hull),this.finMat.color.set(e.fin)}play(t){let e=ep(t);e&&(this.stop(),this.emote=e,this.t=0,this.ci=0,this.lt=0)}stop(){this.emote&&this.hooks.stop?.(this.emote),this.emote=null;for(let t in this.prop)this.prop[t].visible=!1;this.L.g.visible=this.R.g.visible=!1,this.halo.visible=!1,this.zed(-1),this.hull.scale.set(1,1,1),this.body.position.set(0,0,0),this.body.rotation.set(0,0,0)}every(t,e=0){return this.tm[e]+=this.dt,this.tm[e]>t?(this.tm[e]=0,!0):!1}once(t,e){return this.lt<t&&e>=t}world(t){return this.body.localToWorld(new C(...t))}puff(t,e){this.hooks.puff?.(this.world(t),e)}confetti(t){this.hooks.confetti?.(this.world(t))}lean(t,e){this.body.rotation.x=t,this.body.rotation.z=e;let n=-1.45;this.body.position.x=Math.sin(e)*n,this.body.position.z=-Math.sin(t)*n,this.body.position.y=n*0+(1-Math.cos(e))*-0}hop(t){this.body.position.y=t}squash(t){this.hull.scale.set(1/Math.sqrt(t),t,1/Math.sqrt(t))}glow(t,e){this.halo.visible=t>.05,this.halo.position.set(...e),this.halo.position.z=tn+.02,this.halo.scale.setScalar((.55+t*.5)*(1+Math.sin(this.t*47)*.05)),this.glowK=t}zed(t){this.zs.forEach((e,n)=>{let s=(t*.55+n/3)%1;e.visible=t>0&&t*.55>(2-n)/3,e.position.set(.55+s*.7+Math.sin(s*7)*.08,1.5+s*1.3,.2),e.scale.setScalar(.35+s*.95),e.rotation.z=Math.sin(s*6)*.2-this.body.rotation.z})}update(t,e,n,s,r){this.dt=t,this.root.position.copy(e);let o=this.X;o.addScaledVector(n,-o.dot(n)),o.lengthSq()<1e-4&&o.copy(s),o.normalize(),So.copy(s).addScaledVector(n,-s.dot(n));let a=So.length();if(a>.25&&o.lerp(So.divideScalar(a),1-Math.exp(-t*7)).addScaledVector(n,-o.dot(n)).normalize(),Mr.crossVectors(o,n),M_.makeBasis(o,n,Mr),this.root.quaternion.setFromRotationMatrix(M_),this.hull.wings&&this.hull.wings.forEach((c,l)=>{c.rotation.y=(l?-1:1)*(.2+Math.sin(r*70)*.5)}),this.glowK=0,this.emote){let c=this.emote;for(this.lt=this.t,this.t+=t;this.ci<c.cue.length&&this.t>=c.cue[this.ci][0];)this.hooks.cue?.(c.cue[this.ci][1],c.cue[this.ci][2],c.id),this.ci++;this.t>=c.len?(this.stop(),this.hooks.end?.(c)):c.play(this.t,this)}}tail(t){return t.set(0,-1.6,0).applyMatrix4(this.root.matrixWorld)}tips(){return this.root.updateMatrixWorld(),[[.52,-1.4,.52],[-.52,-1.4,-.52]].map(t=>new C(...t).applyMatrix4(this.root.matrixWorld))}},M_=new Ht;function b_(i){let t=new Ma(i);return t.magFilter=t.minFilter=$e,t.generateMipmaps=!1,t.colorSpace=Vn,t}function E_(){let i=new Ce,t=se("#59613c"),e=se("#3f452c"),n=se("#1d1c1a");i.add(Rt(Ze(3.4,.9,5.6),t,0,-.35,0),Rt(Ze(3,.5,4.2),t,0,.25,-.3),Rt(Ze(2.1,.85,2.4),e,0,.85,.3));for(let h of[-1,1]){i.add(Rt(Ze(.8,1.05,6),n,h*1.75,-.75,0),Rt(Ze(.95,.12,6.1),t,h*1.75,-.15,0));for(let u=0;u<5;u++)i.add(Rt(ln(.38,.38,.86,8).rotateZ(Math.PI/2),e,h*1.77,-.85,(u-2)*1.15))}let s=Rt(ln(.13,.16,3.6,8).rotateX(Math.PI/2-.12),e,0,1.15,3);i.add(s,Rt(ln(.22,.22,.4,8).rotateX(Math.PI/2-.12),n,0,1.36,4.7),Rt(ln(.4,.45,.25,8),t,.4,1.38,0));let r=Rt(ln(.02,.02,2.2,4),n,-.8,2.3,-.6);i.add(r),i.add(Rt(Ze(.05,.5,.8),new wn({color:"#e0382a"}),-.8,3.1,-.2),Rt(Ze(.34,.26,.34),new wn({color:"#ff5a3c"}),.55,1.62,-.55));let o=[...i.children],a=o.map(h=>[h.material,h.position.clone(),h.rotation.clone()]),c=se("#1b1a19"),l=new Set([o[2],s,o[o.indexOf(s)+1],o[o.indexOf(s)+2]]);return i.wreck=h=>o.forEach((u,f)=>{let[d,p,y]=a[f];u.material=h?c:d,u.position.copy(p),u.rotation.copy(y),u.visible=!h||f<o.length-3,h&&l.has(u)&&(u.position.x+=1.5,u.position.y-=.25,u.rotation.z+=.35),i.t=0}),i.toss=h=>{if(i.t>1.5)return;i.t+=h;let u=Math.max(0,13*i.t-9*i.t*i.t),f=Math.min(1,i.t/1.44);for(let d of l){let[,p,y]=a[o.indexOf(d)];d.position.set(p.x+1.5*f,p.y-.25*f+u,p.z),d.rotation.set(y.x,y.y,y.z+.35*f+(1-f)*f*5)}},i}function w_(i,t=4){let e=o=>i[Math.max(0,Math.min(i.length-1,o))],n=[];for(let o=0;o<i.length-1;o++){let a=e(o-1),c=e(o),l=e(o+1),h=e(o+2),u=Math.hypot(l[0]-c[0],l[1]-c[1],l[2]-c[2]),f=Math.max(1,Math.round(u/t));for(let d=0;d<f;d++){let p=d/f,y=p*p,g=y*p,m=[];for(let x=0;x<4;x++){let S=a[x]??12,v=c[x]??12,M=l[x]??12,T=h[x]??12;m.push(x===3?v+(M-v)*p:.5*(2*v+(M-S)*p+(2*S-5*v+4*M-T)*y+(3*v-S-3*M+T)*g))}n.push(m)}}let s=e(i.length-1);n.push([s[0],s[1],s[2],s[3]??12]);let r=0;n[0].s=0;for(let o=1;o<n.length;o++)r+=Math.hypot(n[o][0]-n[o-1][0],n[o][1]-n[o-1][1],n[o][2]-n[o-1][2]),n[o].s=r;return n.length_m=r,n}function A_(i,t,e,n,s=-1,r=30){let o=1e18,a=0,c=s<0?0:Math.max(0,s-r),l=s<0?i.length:Math.min(i.length,s+r);for(let h=c;h<l;h++){let u=i[h],f=(u[0]-t)**2+(u[1]-e)**2+(u[2]-n)**2;f<o&&(o=f,a=h)}return{i:a,d:Math.sqrt(o)}}function To(i,t){let e=1;for(;e<i.length-1&&i[e].s<t;)e++;let n=i[e-1],s=i[e],r=Math.max(0,Math.min(1,(t-n.s)/(s.s-n.s||1))),o=[0,1,2].map(c=>n[c]+(s[c]-n[c])*r),a=Math.hypot(s[0]-n[0],s[1]-n[1],s[2]-n[2])||1;return{p:o,d:[0,1,2].map(c=>(s[c]-n[c])/a),i:e}}var Je=1/120,We={thrust:64,gravity:25,turn:4.4,drag:.0017,crash:21,land:15,slide:16,stand:1.45,outside:1.6,radius:.5,len:.95},An=(i=0,t=0,e=0)=>new C(i,t,e),su=An(0,1,0),np=An(0,-1,0),ei=An(),es=An(),YT=An(),sn=An(),ip=An(),sc=An(),rc=An(),ru=An(),Ys=An(),oc=(i,t,e)=>i<t?t:i>e?e:i,C_=i=>Math.atan2(Math.sin(i),Math.cos(i)),ac=class{constructor(t,e){this.world=t,this.meta=e,this.route=e.route,this.tune=We,this.pos=An(),this.vel=An(),this.nose=An(),this.side=An(),this.spot=An(),this.ev=[],this.target=new C(...e.target.p),this.reset()}reset(){let t=this.meta.start;this.home(An(...t.p),t.yaw),Object.assign(this,{time:0,tick:0,state:"ready",style:0,crashes:0,prog:0,progS:0,cp:0,near:99,contact:0,topSpeed:0,burns:0,shieldT:0,spotProg:0,skim:0,skimT:0,skimD:0,skimN:99,scorch:0,scorchT:0,turn:0,turnT:0,threadCd:0,threadIn:0,fast:0,fall:0,lateS:-99,composed:!1,lastTurn:-9,ev:[],log:{}})}home(t,e){let n=this.world.ray(ei.copy(t).setY(t.y+1),np,200);this.pos.copy(t),n&&(this.pos.y=n.point.y+We.stand),this.vel.set(0,0,0),this.nose.copy(su),this.view=e,this.side.set(Math.cos(e),0,-Math.sin(e)),this.landed=!0,this.thrusting=!1,this.warn=0,this.burn=null,this.spot.copy(this.pos),this.spotYaw=e}emit(t,e={}){this.ev.push({type:t,...e})}award(t,e){e=Math.round(e),!(e<4)&&(this.style+=e,this.log[t]=(this.log[t]||0)+e,this.emit("style",{name:t,pts:e}))}launch(){this.state==="ready"&&(this.state="fly",this.emit("launch"))}respawn(){let t=this.spotProg;this.home(this.spot.clone(),this.spotYaw),this.prog=t,this.progS=this.route[t].s,this.state="fly",this.contact=this.fall=0,this.skim=this.scorch=this.turn=0,this.emit("respawn")}crash(t){this.state==="fly"&&(this.state="dead",this.crashes++,this.emit("crash",{reason:t,speed:this.vel.length()}),this.vel.set(0,0,0),this.thrusting=!1)}turnNose(t,e){let n=this.nose,s=this.side,r=We.turn*Je;if(!t){Ys.set(Math.cos(this.view),0,-Math.sin(this.view)),Ys.addScaledVector(n,-Ys.dot(n));let o=Ys.length();o>.35&&s.copy(Ys).divideScalar(o)}if(e&&(ei.crossVectors(s,n),n.multiplyScalar(Math.cos(r*e)).addScaledVector(ei,Math.sin(r*e))),t){ei.copy(n);let o=Math.cos(r*t),a=Math.sin(r*t);n.multiplyScalar(o).addScaledVector(s,a),s.multiplyScalar(o).addScaledVector(ei,-a)}n.normalize(),s.addScaledVector(n,-s.dot(n)).normalize()}turnView(){let t=this.vel,e=this.nose,n=-Math.sin(this.view),s=-Math.cos(this.view),r=Math.hypot(t.x,t.z),o=Math.min(1.6,r*.05)/(r||1),a=t.x*o,c=t.z*o;if(e.x*n+e.z*s>-.25){let u=this.landed?.8:.55;a+=e.x*u,c+=e.z*u}let l=Math.hypot(a,c);if(l<.12)return;let h=C_(Math.atan2(-a,-c)-this.view);this.view=C_(this.view+oc(h*2.6*Math.min(1,l),-2.4,2.4)*Je)}stand(t,e){t||e?(sc.copy(this.nose),this.turnNose(t,e),this.nose.y<.5&&this.nose.copy(sc)):this.nose.lerp(su,1-Math.exp(-Je*7)).normalize(),this.turnView()}step(t){if(this.tick++,this.state==="dead"||this.state==="done"||this.state==="watch"){this.state==="dead"&&(this.time+=Je);return}let e=oc(t.x||0,-1,1),n=oc(t.y||0,-1,1),s=!!t.go,r=this.vel;if(this.state==="ready"){this.stand(e,n);return}if(this.time+=Je,s&&!this.thrusting&&(this.burns++,this.emit("burn")),this.thrusting=s,this.landed){if(!s){this.stand(e,n),this.movers();return}this.landed=!1,this.emit("takeoff")}this.turnNose(e,n);let o=YT.copy(r).normalize();s&&r.addScaledVector(this.nose,We.thrust*Je),r.y-=We.gravity*Je;let a=r.length();if(r.multiplyScalar(1-We.drag*a*Je),this.topSpeed=Math.max(this.topSpeed,a),this.fall=Math.max(-r.y,this.fall-30*Je),a>28){let c=Math.acos(oc(o.dot(es.copy(r).normalize()),-1,1))/Je;c>1.05&&(this.turn+=(c-.8)*a*Je*1.5,this.turnT=.25,this.lastTurn=this.time)}this.contact=Math.max(0,this.contact-Je),this.move(),this.turnView(),this.state==="fly"&&(this.tick%4===0&&this.score(Je*4),this.state==="fly"&&this.pos.distanceTo(this.target)<(this.meta.target.r||5)&&this.progS>this.route.at(-1).s-90&&this.win())}move(){let t=this.vel,e=this.pos,n=t.length()*Je;if(n>.02){sn.copy(t).normalize();let r=this.world.ray(e,sn,n+We.radius*.8);if(r){if(this.touch(sn.copy(r.normal),r.mat),this.state!=="fly"){e.copy(r.point);return}sn.copy(t).normalize();let o=t.length()*Je;this.world.ray(e,sn,o+.1)||e.addScaledVector(t,Je)}else e.addScaledVector(t,Je)}else e.addScaledVector(t,Je);let s=this.landed?0:We.len;for(let r=-1;r<=1;r+=2){ip.copy(e).addScaledVector(this.nose,r*s);let o=this.world.closest(ip,We.radius);if(o&&o.distance<We.radius){sn.copy(ip).sub(o.point);let a=sn.length();if(a<1e-4?sn.copy(o.normal):sn.divideScalar(a),sn.dot(es.copy(e).sub(o.point))<0&&sn.negate(),e.addScaledVector(sn,We.radius-o.distance+.002),this.touch(sn,o.mat),this.state!=="fly"||this.landed)return}}this.movers()}movers(){let t=this.pos;for(let e of this.meta.movers||[])for(let n of xr(e,this.time)){let s=We.radius+.25;if(ei.set(t.x-n.c[0],t.y-n.c[1],t.z-n.c[2]),Math.abs(ei.x)+Math.abs(ei.y)+Math.abs(ei.z)>n.h[0]+n.h[1]+n.h[2]+4)continue;let r=0,o=!0,a=1e9,c=0,l=1,h=[0,0,0];for(let u=0;u<3;u++){let f=ei.x*n.q[u][0]+ei.y*n.q[u][1]+ei.z*n.q[u][2],d=Math.abs(f)-n.h[u];d>0&&(o=!1,r+=d*d,h[u]=Math.sign(f)*d),-d<a&&(a=-d,c=u,l=Math.sign(f)||1)}if(o||r<s*s){if(o)sn.set(...n.q[c]).multiplyScalar(l),t.addScaledVector(sn,a+s);else{let f=Math.sqrt(r);sn.set(0,0,0);for(let d=0;d<3;d++)sn.addScaledVector(es.set(...n.q[d]),h[d]/f);t.addScaledVector(sn,s-f+.01)}let u=xr(e,this.time+Je).find(f=>Math.hypot(f.c[0]-n.c[0],f.c[1]-n.c[1],f.c[2]-n.c[2])<2);if(u?(sc.set(u.c[0]-n.c[0],u.c[1]-n.c[1],u.c[2]-n.c[2]).divideScalar(Je),this.vel.sub(sc),this.touch(sn,3,!0),this.vel.add(sc)):this.touch(sn,3,!0),this.state!=="fly")return}}}inWay(t){return(this.meta.movers||[]).some(e=>{if(!e.a)return!1;es.set(...e.b).sub(rc.set(...e.a));let n=oc(ru.copy(t).sub(rc).dot(es)/(es.lengthSq()||1),0,1);return ru.addScaledVector(es,-n).length()<(e.w||Math.max(...e.size))/2+3})}touch(t,e,n){let s=this.vel,r=-s.dot(t);if(r<=0)return;Ys.copy(s).addScaledVector(t,r);let o=Ys.length(),a=this.nose.y>.55||s.length()<6,c=this.time<this.shieldT;if(!n&&t.y>.7&&e!==5&&!this.thrusting&&a&&r<We.land&&o<We.slide){let l=this.world.ray(ei.copy(this.pos).addScaledVector(su,.5),np,6);if(l){s.set(0,0,0),this.landed=!0,this.pos.y=l.point.y+We.stand,this.inWay(this.pos)||(this.spot.copy(this.pos),this.spotYaw=this.view,this.spotProg=this.prog),this.emit("land",{hard:r,mat:e}),this.fall>26&&this.progS>this.lateS+40&&(this.award("LATE BURN",60+(this.fall-26)*6),this.lateS=this.progS),this.fall=0;return}}if(e===5){this.crash("water");return}if(r>We.crash+(c&&!n?22:0)){this.crash(n?"mover":"wall");return}this.landed=!1,s.addScaledVector(t,r*1.2),o>.1&&s.addScaledVector(Ys,-Math.min(.5,.25*r/o)),this.contact<=0&&this.emit("bump",{vn:r,mat:e,n:t.clone()}),this.contact=.12}score(t){let e=this.vel.length(),n=this.pos,s=A_(this.route,n.x,n.y,n.z,this.prog,45);this.prog=s.i,this.progS=this.route[this.prog].s;let r=this.meta.checkpoints;for(;s.d<45&&this.cp<r.length-1&&this.progS>r[this.cp+1];){this.cp++;let l=To(this.route,r[this.cp]),h=this.world.ray(ei.set(...l.p),np,120);h&&h.mat!==5&&(this.spot.copy(h.point).y+=We.stand,this.spotYaw=Math.atan2(-l.d[0],-l.d[2]),this.spotProg=l.i),this.emit("checkpoint",{i:this.cp})}let o=this.route[s.i];n.y-o[1]>(this.meta.ceil||60)||Math.hypot(n.x-o[0],n.z-o[2])>(this.meta.range||130)?(this.warn+=t,this.warn>We.outside&&this.crash("airspace")):this.warn=Math.max(0,this.warn-t*.5);let c=this.world.closest(n,9);if(this.near=c?c.distance:99,this.nearPoint=c?c.point:null,!this.landed){if(e>26&&c&&c.distance<7.5&&(this.skim+=Math.pow(1.12-c.distance/7.5,1.4)*e*t*3.2,this.skimT=.28,this.skimD+=t),e>32&&c&&(this.skimN=Math.min(this.skimN,c.distance)),(this.skimT-=t)<=0&&this.skim&&(this.skimD<.3&&this.skimN<7.5?this.award("NEAR MISS",30+(7.5-this.skimN)*18):this.award(this.skim>180?"WALL HUGGER":"SKIM",Math.min(this.skim,450)),this.skim=this.skimD=0,this.skimN=99),this.thrusting&&e>15){es.copy(this.nose).negate();let l=this.world.ray(n,es,7);l&&(this.scorch+=t*240,this.scorchT=.3),this.burn=l?l.point.clone():null}else this.burn=null;if((this.scorchT-=t)<=0&&this.scorch&&(this.award("SCORCH",Math.min(this.scorch,360)),this.scorch=0),(this.turnT-=t)<=0&&this.turn&&(this.turn>22&&this.award("HARD TURN",Math.min(this.turn*1.3,320)),this.turn=0),e>62?(this.fast+=t)>1.2&&(this.award("FLAT OUT",75),this.fast=-1.2):this.fast=0,this.threadCd-=t,e>28&&this.threadCd<=0){sn.copy(this.vel).normalize(),rc.crossVectors(sn,su).normalize(),ru.crossVectors(rc,sn);let l=d=>{let p=this.world.ray(n,d,13);if(!p)return 0;let y=this.world.ray(n,es.copy(d).negate(),13);return y?p.distance+y.distance:0},h=l(rc),u=l(ru),f=Math.min(h||99,u||99);f<21?(this.threadIn=(this.threadIn||0)+t)>.03&&(this.award("THREADED",40+(21-f)*12),this.threadCd=1.4,this.threadIn=0):this.threadIn=0}}}flush(){this.skim&&this.award("SKIM",Math.min(this.skim,450)),this.scorch&&this.award("SCORCH",Math.min(this.scorch,360)),this.turn>22&&this.award("HARD TURN",Math.min(this.turn*1.3,320)),this.skim=this.scorch=this.turn=0}win(){this.state="done",this.flush(),this.award("DIRECT HIT",200),this.vel.length()>55&&this.award("FULL SEND",120),this.time-this.lastTurn<.6&&this.award("LAST SECOND",100),this.crashes||this.award("CLEAN RUN",250),this.emit("win")}};var Eo=Math.pow(2,-24),cc=Symbol("SKIP_GENERATION"),ou={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[cc]:!1};function Be(i,t,e){return e.min.x=t[i],e.min.y=t[i+1],e.min.z=t[i+2],e.max.x=t[i+3],e.max.y=t[i+4],e.max.z=t[i+5],e}function lc(i){let t=-1,e=-1/0;for(let n=0;n<3;n++){let s=i[n+3]-i[n];s>e&&(e=s,t=n)}return t}function sp(i,t,e){for(let n=0;n<3;n++){let s=t[i+2*n],r=t[i+2*n+1],o=s-r,a=s+r;o<e[n]&&(e[n]=o),a>e[n+3]&&(e[n+3]=a)}}function au(i){let t=i[3]-i[0],e=i[4]-i[1],n=i[5]-i[2];return 2*(t*e+e*n+n*t)}function _e(i,t){return t[i+15]===65535}function we(i,t){return t[i+6]}function Le(i,t){return t[i+14]}function be(i){return i+8}function Te(i,t){let e=t[i+6];return i+e*8}function wo(i,t){return t[i+7]}function cu(i,t,e,n,s){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,h=-1/0,u=1/0,f=1/0,d=1/0,p=-1/0,y=-1/0,g=-1/0,m=i.offset||0;for(let x=(t-m)*6,S=(t+e-m)*6;x<S;x+=6){let v=i[x+0],M=i[x+1],T=v-M,_=v+M;T<r&&(r=T),_>c&&(c=_),v<u&&(u=v),v>p&&(p=v);let b=i[x+2],R=i[x+3],E=b-R,L=b+R;E<o&&(o=E),L>l&&(l=L),b<f&&(f=b),b>y&&(y=b);let I=i[x+4],D=i[x+5],U=I-D,B=I+D;U<a&&(a=U),B>h&&(h=B),I<d&&(d=I),I>g&&(g=I)}n[0]=r,n[1]=o,n[2]=a,n[3]=c,n[4]=l,n[5]=h,s[0]=u,s[1]=f,s[2]=d,s[3]=p,s[4]=y,s[5]=g}var is=8,op=8,rp=new Int32Array(is),ns=new Float32Array(is*6),Ao=new Float32Array(is*6),Bi=new Float32Array(6),lu=new Float32Array(6),$s=new Int32Array(op),P_=new Float32Array(op*6);function JT(i,t,e,n){for(let s=0;s<3;s++){let r=t[i+2*s],o=t[i+2*s+1],a=r-o,c=r+o;a<e[n+s]&&(e[n+s]=a),c>e[n+s+3]&&(e[n+s+3]=c)}}function I_(i,t){let e=i[t+3]-i[t],n=i[t+4]-i[t+1],s=i[t+5]-i[t+2];return 2*(e*n+n*s+s*e)}function L_(i,t,e,n,s,r){let o=-1,a=0;if(r===0)o=lc(t),o!==-1&&(a=(t[o]+t[o+3])/2);else if(r===1)o=lc(i),o!==-1&&(a=KT(e,n,s,o));else if(r===2){let c=au(i),l=1.25*s,h=e.offset||0,u=(n-h)*6,f=(n+s-h)*6;for(let d=0;d<3;d++){let p=t[d],m=(t[d+3]-p)/is;if(s<op){for(let x=0;x<s;x++){let S=u+x*6,v=e[S+2*d],M=x;for(;M>0&&e[$s[M-1]+2*d]>v;)$s[M]=$s[M-1],M--;$s[M]=S}for(let x=0;x<3;x++)Bi[x]=1/0,Bi[x+3]=-1/0,lu[x]=1/0,lu[x+3]=-1/0;for(let x=s-1;x>=0;x--)sp($s[x],e,lu),P_.set(lu,x*6);for(let x=0;x<s-1;x++){sp($s[x],e,Bi);let S=e[$s[x+1]+2*d];if(e[$s[x]+2*d]===S)continue;let v=x+1,M=s-v,T=au(Bi)/c,_=I_(P_,v*6)/c,b=1+1.25*(T*v+_*M);b<l&&(o=d,l=b,a=S)}}else{for(let v=0;v<is;v++){rp[v]=0;for(let M=0;M<3;M++)ns[v*6+M]=1/0,ns[v*6+M+3]=-1/0}for(let v=u;v<f;v+=6){let _=~~((e[v+2*d]-p)/m);_>=is&&(_=is-1),rp[_]++,JT(v,e,ns,_*6)}let x=(is-1)*6;for(let v=0;v<6;v++)Ao[x+v]=ns[x+v];for(let v=is-2;v>=0;v--){let M=v*6,T=M+6;for(let _=0;_<3;_++)Ao[M+_]=Math.min(ns[M+_],Ao[T+_]),Ao[M+_+3]=Math.max(ns[M+_+3],Ao[T+_+3])}let S=0;for(let v=0;v<is-1;v++){let M=v*6,T=rp[v];if(T!==0)for(let L=0;L<3;L++)S===0?(Bi[L]=ns[M+L],Bi[L+3]=ns[M+L+3]):(Bi[L]=Math.min(Bi[L],ns[M+L]),Bi[L+3]=Math.max(Bi[L+3],ns[M+L+3]));S+=T;let _=0,b=0;S!==0&&(_=au(Bi)/c);let R=s-S;R!==0&&(b=I_(Ao,M+6)/c);let E=1+1.25*(_*S+b*R);E<l&&(o=d,l=E,a=p+m+v*m)}}}}else typeof r=="function"?{axis:o,pos:a}=r(i,t,e,n,s,e.offset):console.warn(`BVH: Invalid build strategy value ${r} used.`);return{axis:o,pos:a}}function KT(i,t,e,n){let s=0,r=i.offset;for(let o=t,a=t+e;o<a;o++)s+=i[(o-r)*6+n*2];return s/e}function D_(i,t,e,n,s,r){let o=n,a=n+s-1,c=r.pos,l=r.axis*2,h=e.offset||0;for(;;){for(;o<=a&&e[(o-h)*6+l]<c;)o++;for(;o<=a&&e[(a-h)*6+l]>=c;)a--;if(o<a){for(let u=0;u<t;u++){let f=i[o*t+u];i[o*t+u]=i[a*t+u],i[a*t+u]=f}for(let u=0;u<6;u++){let f=o-h,d=a-h,p=e[f*6+u];e[f*6+u]=e[d*6+u],e[d*6+u]=p}o++,a--}else return o}}var jT=Math.pow(2,32),Co=new Float32Array(6),hu=new Float32Array(6);function QT(i,t,e,n,s,r){let{maxDepth:o,verbose:a,targetLeafSize:c,_strictLeafSize:l=1/0,strategy:h,onProgress:u,useSharedArrayBuffer:f=!1}=s,d=i.primitiveBuffer,p=i.primitiveBufferStride,y=f?SharedArrayBuffer:ArrayBuffer,g=new y(32*Math.max(1,2*Math.ceil(n)-1)),m=new Float32Array(g),x=new Uint32Array(g),S=new Uint16Array(g),v=0,M=!1;return cu(t,e,n,Co,hu),b(e,n,0),g.slice(0,v*32);function T(R){u&&u((R-r.offset)/r.count)}function _(R,E,L){let I=R*2;x[R+6]=E,S[I+14]=L,S[I+15]=65535,T(E+L)}function b(R,E,L){let I=v++,D=I*8;m.set(Co,D),!M&&L>=o&&(M=!0,a&&console.warn(`BVH: Max depth of ${o} reached when generating BVH. Consider increasing maxDepth.`));let U=E>l;if(E<=c&&!U||L>=o){_(D,R,E);return}let B=L_(Co,hu,t,R,E,h),G=B.axis===-1?-1:D_(d,p,t,R,E,B);if(B.axis===-1||G===R||G===R+E){if(!U){_(D,R,E);return}B.axis=Math.max(0,lc(Co)),G=R+Math.max(1,Math.floor(E/2))}x[D+7]=B.axis;let k=G-R;cu(t,R,k,Co,hu),b(R,k,L+1);let J=v-I;if(J>jT)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");x[D+6]=J;let X=E-k;cu(t,G,X,Co,hu),b(G,X,L+1)}}function N_(i,t){let e=i.getRootRanges(t.range),n=e[0],s=e[e.length-1],r={offset:n.offset,count:s.offset+s.count-n.offset},o=new Float32Array(6*r.count);o.offset=r.offset,i.computePrimitiveBounds(r.offset,r.count,o),i._roots=e.map(a=>QT(i,o,a.offset,a.count,t,r))}var Zs=class{constructor(t){this._getNewPrimitive=t,this._primitives=[]}getPrimitive(){let t=this._primitives;return t.length===0?this._getNewPrimitive():t.pop()}releasePrimitive(t){this._primitives.push(t)}};var ap=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let t=[],e=null;this.setBuffer=n=>{e&&t.push(e),e=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{e=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,t.length!==0&&this.setBuffer(t.pop())}}},ue=new ap;var Js,Po,Ro=[],uu=new Zs(()=>new Re);function U_(i,t,e,n,s,r){Js=uu.getPrimitive(),Po=uu.getPrimitive(),Ro.push(Js,Po),ue.setBuffer(i._roots[t]);let o=cp(0,i.geometry,e,n,s,r);ue.clearBuffer(),uu.releasePrimitive(Js),uu.releasePrimitive(Po),Ro.pop(),Ro.pop();let a=Ro.length;return a>0&&(Po=Ro[a-1],Js=Ro[a-2]),o}function cp(i,t,e,n,s=null,r=0,o=0){let{float32Array:a,uint16Array:c,uint32Array:l}=ue,h=i*2;if(_e(h,c)){let f=we(i,l),d=Le(h,c);return Be(i,a,Js),n(f,d,!1,o,r+i/8,Js)}else{let E=function(I){let{uint16Array:D,uint32Array:U}=ue,B=I*2;for(;!_e(B,D);)I=be(I),B=I*2;return we(I,U)},L=function(I){let{uint16Array:D,uint32Array:U}=ue,B=I*2;for(;!_e(B,D);)I=Te(I,U),B=I*2;return we(I,U)+Le(B,D)},f=be(i),d=Te(i,l),p=f,y=d,g,m,x,S;if(s&&(x=Js,S=Po,Be(p,a,x),Be(y,a,S),g=s(x),m=s(S),m<g)){p=d,y=f;let I=g;g=m,m=I,x=S}x||(x=Js,Be(p,a,x));let v=_e(p*2,c),M=e(x,v,g,o+1,r+p/8),T;if(M===2){let I=E(p),U=L(p)-I;T=n(I,U,!0,o+1,r+p/8,x)}else T=M&&cp(p,t,e,n,s,r,o+1);if(T)return!0;S=Po,Be(y,a,S);let _=_e(y*2,c),b=e(S,_,m,o+1,r+y/8),R;if(b===2){let I=E(y),U=L(y)-I;R=n(I,U,!0,o+1,r+y/8,S)}else R=b&&cp(y,t,e,n,s,r,o+1);return!!R}}var hc=new ue.constructor,fu=new ue.constructor,Ks=new Zs(()=>new Re),Io=new Re,Lo=new Re,hp=new Re,up=new Re,fp=!1;function F_(i,t,e,n){if(fp)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");fp=!0;let s=i._roots,r=t._roots,o,a=0,c=0,l=new Ht().copy(e).invert();for(let h=0,u=s.length;h<u;h++){hc.setBuffer(s[h]),c=0;let f=Ks.getPrimitive();Be(0,hc.float32Array,f),f.applyMatrix4(l);for(let d=0,p=r.length;d<p&&(fu.setBuffer(r[d]),o=ki(0,0,e,l,n,a,c,0,0,f),fu.clearBuffer(),c+=r[d].byteLength/32,!o);d++);if(Ks.releasePrimitive(f),hc.clearBuffer(),a+=s[h].byteLength/32,o)break}return fp=!1,o}function ki(i,t,e,n,s,r=0,o=0,a=0,c=0,l=null,h=!1){let u,f;h?(u=fu,f=hc):(u=hc,f=fu);let d=u.float32Array,p=u.uint32Array,y=u.uint16Array,g=f.float32Array,m=f.uint32Array,x=f.uint16Array,S=i*2,v=t*2,M=_e(S,y),T=_e(v,x),_=!1;if(T&&M)h?_=s(we(t,m),Le(t*2,x),we(i,p),Le(i*2,y),c,o+t/8,a,r+i/8):_=s(we(i,p),Le(i*2,y),we(t,m),Le(t*2,x),a,r+i/8,c,o+t/8);else if(T){let b=Ks.getPrimitive();Be(t,g,b),b.applyMatrix4(e);let R=be(i),E=Te(i,p);Be(R,d,Io),Be(E,d,Lo);let L=b.intersectsBox(Io),I=b.intersectsBox(Lo);_=L&&ki(t,R,n,e,s,o,r,c,a+1,b,!h)||I&&ki(t,E,n,e,s,o,r,c,a+1,b,!h),Ks.releasePrimitive(b)}else{let b=be(t),R=Te(t,m);Be(b,g,hp),Be(R,g,up);let E=l.intersectsBox(hp),L=l.intersectsBox(up);if(E&&L)_=ki(i,b,e,n,s,r,o,a,c+1,l,h)||ki(i,R,e,n,s,r,o,a,c+1,l,h);else if(E)if(M)_=ki(i,b,e,n,s,r,o,a,c+1,l,h);else{let I=Ks.getPrimitive();I.copy(hp).applyMatrix4(e);let D=be(i),U=Te(i,p);Be(D,d,Io),Be(U,d,Lo);let B=I.intersectsBox(Io),G=I.intersectsBox(Lo);_=B&&ki(b,D,n,e,s,o,r,c,a+1,I,!h)||G&&ki(b,U,n,e,s,o,r,c,a+1,I,!h),Ks.releasePrimitive(I)}else if(L)if(M)_=ki(i,R,e,n,s,r,o,a,c+1,l,h);else{let I=Ks.getPrimitive();I.copy(up).applyMatrix4(e);let D=be(i),U=Te(i,p);Be(D,d,Io),Be(U,d,Lo);let B=I.intersectsBox(Io),G=I.intersectsBox(Lo);_=B&&ki(R,D,n,e,s,o,r,c,a+1,I,!h)||G&&ki(R,U,n,e,s,o,r,c,a+1,I,!h),Ks.releasePrimitive(I)}}return _}var du=new class{constructor(){let i=null,t=null,e=null,n=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(r,o)=>{if(n)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=o,this.buffer=i=r._roots[o],this.uint16Array=e=new Uint16Array(i),this.uint32Array=t=new Uint32Array(i)},this.reset=()=>{this.root=null,this.buffer=i=null,this.uint16Array=e=null,this.uint32Array=t=null},this.getRangeStart=r=>{let o=r*2;for(;!_e(o,e);)r=be(r),o=r*2;return we(r,t)},this.getRangeEnd=r=>{let o=r*2;for(;!_e(o,e);)r=Te(r,t),o=r*2;return we(r,t)+Le(o,e)};let s=(r,o,a)=>{let c=o*2,l=_e(c,e);if(!r(a,l,o)&&!l){let u=be(o),f=Te(o,t);s(r,u,a+1),s(r,f,a+1)}};this.traverseBuffer=r=>{if(n)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");n=!0;try{s(r,0,0)}finally{n=!1}},this.traverse=r=>{this.traverseBuffer((o,a,c)=>{if(a){let l=c*2,h=t[c+6],u=e[l+14];return r(o,a,new Float32Array(i,c*4,6),h,u)}else{let l=wo(c,t);return r(o,a,new Float32Array(i,c*4,6),l)}})}}};var O_="0.10.1";var B_=new Re,Do=new Float32Array(6);typeof window<"u"&&(window.__THREE_MESH_BVH__?console.warn("three-mesh-bvh: Multiple instances of three-mesh-bvh being imported."):window.__THREE_MESH_BVH__=O_);var pu=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(t){t={...ou,...t},N_(this,t)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(t,e,n,s){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,h=-1/0;for(let u=t,f=t+e;u<f;u++){this.writePrimitiveBounds(u,Do,0);let[d,p,y,g,m,x]=Do;d<r&&(r=d),g>c&&(c=g),p<o&&(o=p),m>l&&(l=m),y<a&&(a=y),x>h&&(h=x)}return n[s+0]=r,n[s+1]=o,n[s+2]=a,n[s+3]=c,n[s+4]=l,n[s+5]=h,n}computePrimitiveBounds(t,e,n){let s=n.offset||0;for(let r=t,o=t+e;r<o;r++){this.writePrimitiveBounds(r,Do,0);let[a,c,l,h,u,f]=Do,d=(a+h)/2,p=(c+u)/2,y=(l+f)/2,g=(h-a)/2,m=(u-c)/2,x=(f-l)/2,S=(r-s)*6;n[S+0]=d,n[S+1]=g+(Math.abs(d)+g)*Eo,n[S+2]=p,n[S+3]=m+(Math.abs(p)+m)*Eo,n[S+4]=y,n[S+5]=x+(Math.abs(y)+x)*Eo}return n}shiftPrimitiveOffsets(t){let e=this._indirectBuffer;if(e){if(e.BYTES_PER_ELEMENT===2&&e.some(n=>n+t>=2**16)){let n=e.buffer.constructor;e=new Uint32Array(new n(4*e.length)),e.set(this._indirectBuffer),this._indirectBuffer=e}for(let n=0,s=e.length;n<s;n++)e[n]+=t}else{let n=this._roots;for(let s=0;s<n.length;s++){let r=n[s],o=new Uint32Array(r),a=new Uint16Array(r),c=r.byteLength/32;for(let l=0;l<c;l++){let h=8*l,u=2*h;_e(u,a)&&(o[h+6]+=t)}}}}traverse(t,e=0){du.setBVH(this,e),du.traverse(t),du.reset()}refit(){let t=this._roots;for(let e=0,n=t.length;e<n;e++){let s=t[e],r=new Uint32Array(s),o=new Uint16Array(s),a=new Float32Array(s),c=s.byteLength/32;for(let l=c-1;l>=0;l--){let h=l*8,u=h*2;if(_e(u,o)){let d=we(h,r),p=Le(u,o);this.writePrimitiveRangeBounds(d,p,Do,0),a.set(Do,h)}else{let d=be(h),p=Te(h,r);for(let y=0;y<3;y++){let g=a[d+y],m=a[d+y+3],x=a[p+y],S=a[p+y+3];a[h+y]=g<x?g:x,a[h+y+3]=m>S?m:S}}}}}getBoundingBox(t){return t.makeEmpty(),this._roots.forEach(n=>{Be(0,new Float32Array(n),B_),t.union(B_)}),t}shapecast(t){let{boundsTraverseOrder:e,intersectsBounds:n,intersectsRange:s,intersectsPrimitive:r,scratchPrimitive:o,iterate:a}=t;if(s&&r){let u=s;s=(f,d,p,y,g)=>u(f,d,p,y,g)?!0:a(f,d,this,r,p,y,o)}else s||(r?s=(u,f,d,p)=>a(u,f,this,r,d,p,o):s=(u,f,d)=>d);let c=!1,l=0,h=this._roots;for(let u=0,f=h.length;u<f;u++){let d=h[u];if(c=U_(this,u,n,s,e,l),c)break;l+=d.byteLength/32}return c}bvhcast(t,e,n){let{intersectsRanges:s}=n;return F_(this,t,e,s)}};function k_(){return typeof SharedArrayBuffer<"u"}function dp(i){return i.index?i.index.count:i.attributes.position.count}function js(i){return dp(i)/3}function eE(i,t=ArrayBuffer){return i>65535?new Uint32Array(new t(4*i)):new Uint16Array(new t(2*i))}function z_(i,t){if(!i.index){let e=i.attributes.position.count,n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,s=eE(e,n);i.setIndex(new Ye(s,1));for(let r=0;r<e;r++)s[r]=r}}function nE(i,t,e){let n=dp(i)/e,s=t||i.drawRange,r=s.start/e,o=(s.start+s.count)/e,a=Math.max(0,r),c=Math.min(n,o)-a;return{offset:Math.floor(a),count:Math.floor(c)}}function iE(i,t){return i.groups.map(e=>({offset:e.start/t,count:e.count/t}))}function pp(i,t,e){let n=nE(i,t,e),s=iE(i,e);if(!s.length)return[n];let r=[],o=n.offset,a=n.offset+n.count,c=dp(i)/e,l=[];for(let f of s){let{offset:d,count:p}=f,y=d,g=isFinite(p)?p:c-d,m=d+g;y<a&&m>o&&(l.push({pos:Math.max(o,y),isStart:!0}),l.push({pos:Math.min(a,m),isStart:!1}))}l.sort((f,d)=>f.pos!==d.pos?f.pos-d.pos:f.type==="end"?-1:1);let h=0,u=null;for(let f of l){let d=f.pos;h!==0&&d!==u&&r.push({offset:u,count:d-u}),h+=f.isStart?1:-1,u=d}return r}function sE(i,t){let e=i[i.length-1],n=e.offset+e.count>2**16,s=i.reduce((l,h)=>l+h.count,0),r=n?4:2,o=t?new SharedArrayBuffer(s*r):new ArrayBuffer(s*r),a=n?new Uint32Array(o):new Uint16Array(o),c=0;for(let l=0;l<i.length;l++){let{offset:h,count:u}=i[l];for(let f=0;f<u;f++)a[c+f]=h+f;c+=u}return a}var mu=class extends pu{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(t){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(t){}constructor(t,e={}){if(t.isBufferGeometry){if(t.index&&t.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(e.useSharedArrayBuffer&&!k_())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=t,this.resolvePrimitiveIndex=e.indirect?n=>this._indirectBuffer[n]:n=>n,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,e={...ou,...e},e[cc]||this.init(e)}init(t){let{geometry:e,primitiveStride:n}=this;if(t.indirect){let s=pp(e,t.range,n),r=sE(s,t.useSharedArrayBuffer);this._indirectBuffer=r}else z_(e,t);super.init(t),!e.boundingBox&&t.setBoundingBox&&(e.boundingBox=this.getBoundingBox(new Re))}getRootRanges(t){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:pp(this.geometry,t,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}};var di=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(t,e){let n=1/0,s=-1/0;for(let r=0,o=t.length;r<o;r++){let c=t[r][e];n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}setFromPoints(t,e){let n=1/0,s=-1/0;for(let r=0,o=e.length;r<o;r++){let a=e[r],c=t.dot(a);n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}isSeparated(t){return this.min>t.max||t.min>this.max}};di.prototype.setFromBox=(function(){let i=new C;return function(e,n){let s=n.min,r=n.max,o=1/0,a=-1/0;for(let c=0;c<=1;c++)for(let l=0;l<=1;l++)for(let h=0;h<=1;h++){i.x=s.x*c+r.x*(1-c),i.y=s.y*l+r.y*(1-l),i.z=s.z*h+r.z*(1-h);let u=e.dot(i);o=Math.min(u,o),a=Math.max(u,a)}this.min=o,this.max=a}})();var rE=(function(){let i=new C,t=new C,e=new C;return function(s,r,o){let a=s.start,c=i,l=r.start,h=t;e.subVectors(a,l),i.subVectors(s.end,s.start),t.subVectors(r.end,r.start);let u=e.dot(h),f=h.dot(c),d=h.dot(h),p=e.dot(c),g=c.dot(c)*d-f*f,m,x;g!==0?m=(u*f-p*d)/g:m=0,x=(u+m*f)/d,o.x=m,o.y=x}})(),uc=(function(){let i=new it,t=new C,e=new C;return function(s,r,o,a){rE(s,r,i);let c=i.x,l=i.y;if(c>=0&&c<=1&&l>=0&&l<=1){s.at(c,o),r.at(l,a);return}else if(c>=0&&c<=1){l<0?r.at(0,a):r.at(1,a),s.closestPointToPoint(a,!0,o);return}else if(l>=0&&l<=1){c<0?s.at(0,o):s.at(1,o),r.closestPointToPoint(o,!0,a);return}else{let h;c<0?h=s.start:h=s.end;let u;l<0?u=r.start:u=r.end;let f=t,d=e;if(s.closestPointToPoint(u,!0,t),r.closestPointToPoint(h,!0,e),f.distanceToSquared(u)<=d.distanceToSquared(h)){o.copy(f),a.copy(u);return}else{o.copy(h),a.copy(d);return}}}})(),V_=(function(){let i=new C,t=new C,e=new Hn,n=new Yn;return function(r,o){let{radius:a,center:c}=r,{a:l,b:h,c:u}=o;if(n.start=l,n.end=h,n.closestPointToPoint(c,!0,i).distanceTo(c)<=a||(n.start=l,n.end=u,n.closestPointToPoint(c,!0,i).distanceTo(c)<=a)||(n.start=h,n.end=u,n.closestPointToPoint(c,!0,i).distanceTo(c)<=a))return!0;let y=o.getPlane(e);if(Math.abs(y.distanceToPoint(c))<=a){let m=y.projectPoint(c,t);if(o.containsPoint(m))return!0}return!1}})();var oE=["x","y","z"],Es=1e-15,H_=Es*Es;function Si(i){return Math.abs(i)<Es}var Cn=class extends qn{constructor(...t){super(...t),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new C),this.satBounds=new Array(4).fill().map(()=>new di),this.points=[this.a,this.b,this.c],this.plane=new Hn,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new Yn,this.needsUpdate=!0}intersectsSphere(t){return V_(t,this)}update(){let t=this.a,e=this.b,n=this.c,s=this.points,r=this.satAxes,o=this.satBounds,a=r[0],c=o[0];this.getNormal(a),c.setFromPoints(a,s);let l=r[1],h=o[1];l.subVectors(t,e),h.setFromPoints(l,s);let u=r[2],f=o[2];u.subVectors(e,n),f.setFromPoints(u,s);let d=r[3],p=o[3];d.subVectors(n,t),p.setFromPoints(d,s);let y=l.length(),g=u.length(),m=d.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,y<Es?g<Es||m<Es?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(n)):g<Es?m<Es?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(t)):m<Es&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(e)),this.plane.setFromNormalAndCoplanarPoint(a,t),this.needsUpdate=!1}};Cn.prototype.closestPointToSegment=(function(){let i=new C,t=new C,e=new Yn;return function(s,r=null,o=null){this.needsUpdate&&this.update();let{start:a,end:c}=s,l=this.points,h,u=1/0,f=this.plane.distanceToPoint(a),d=this.plane.distanceToPoint(c);if(f*d<0&&this.plane.intersectLine(s,i)!==null&&this.containsPoint(i))return r&&r.copy(i),o&&o.copy(i),0;for(let p=0;p<3;p++){let y=(p+1)%3;e.start.copy(l[p]),e.end.copy(l[y]),uc(e,s,i,t),h=i.distanceToSquared(t),h<u&&(u=h,r&&r.copy(i),o&&o.copy(t))}return this.closestPointToPoint(a,i),h=a.distanceToSquared(i),h<u&&(u=h,r&&r.copy(i),o&&o.copy(a)),this.closestPointToPoint(c,i),h=c.distanceToSquared(i),h<u&&(u=h,r&&r.copy(i),o&&o.copy(c)),Math.sqrt(u)}})();Cn.prototype.intersectsTriangle=(function(){let i=new Cn,t=new di,e=new di,n=new C,s=new C,r=new C,o=new C,a=new Yn,c=new Yn,l=new C,h=new it,u=new it;function f(S,v,M,T){let _=n;!S.isDegenerateIntoPoint&&!S.isDegenerateIntoSegment?_.copy(S.plane.normal):_.copy(v.plane.normal);let b=S.satBounds,R=S.satAxes;for(let I=1;I<4;I++){let D=b[I],U=R[I];if(t.setFromPoints(U,v.points),D.isSeparated(t)||(o.copy(_).cross(U),t.setFromPoints(o,S.points),e.setFromPoints(o,v.points),t.isSeparated(e)))return!1}let E=v.satBounds,L=v.satAxes;for(let I=1;I<4;I++){let D=E[I],U=L[I];if(t.setFromPoints(U,S.points),D.isSeparated(t)||(o.crossVectors(_,U),t.setFromPoints(o,S.points),e.setFromPoints(o,v.points),t.isSeparated(e)))return!1}return M&&(T||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),M.start.set(0,0,0),M.end.set(0,0,0)),!0}function d(S,v,M,T,_,b,R,E,L,I,D){let U=R/(R-E);I.x=T+(_-T)*U,D.start.subVectors(v,S).multiplyScalar(U).add(S),U=R/(R-L),I.y=T+(b-T)*U,D.end.subVectors(M,S).multiplyScalar(U).add(S)}function p(S,v,M,T,_,b,R,E,L,I,D){if(_>0)d(S.c,S.a,S.b,T,v,M,L,R,E,I,D);else if(b>0)d(S.b,S.a,S.c,M,v,T,E,R,L,I,D);else if(E*L>0||R!=0)d(S.a,S.b,S.c,v,M,T,R,E,L,I,D);else if(E!=0)d(S.b,S.a,S.c,M,v,T,E,R,L,I,D);else if(L!=0)d(S.c,S.a,S.b,T,v,M,L,R,E,I,D);else return!0;return!1}function y(S,v,M,T){let _=v.degenerateSegment,b=S.plane.distanceToPoint(_.start),R=S.plane.distanceToPoint(_.end);return Si(b)?Si(R)?f(S,v,M,T):(M&&(M.start.copy(_.start),M.end.copy(_.start)),S.containsPoint(_.start)):Si(R)?(M&&(M.start.copy(_.end),M.end.copy(_.end)),S.containsPoint(_.end)):S.plane.intersectLine(_,n)!=null?(M&&(M.start.copy(n),M.end.copy(n)),S.containsPoint(n)):!1}function g(S,v,M){let T=v.a;return Si(S.plane.distanceToPoint(T))&&S.containsPoint(T)?(M&&(M.start.copy(T),M.end.copy(T)),!0):!1}function m(S,v,M){let T=S.degenerateSegment,_=v.a;return T.closestPointToPoint(_,!0,n),_.distanceToSquared(n)<H_?(M&&(M.start.copy(_),M.end.copy(_)),!0):!1}function x(S,v,M,T){if(S.isDegenerateIntoSegment)if(v.isDegenerateIntoSegment){let _=S.degenerateSegment,b=v.degenerateSegment,R=s,E=r;_.delta(R),b.delta(E);let L=n.subVectors(b.start,_.start),I=R.x*E.y-R.y*E.x;if(Si(I))return!1;let D=(L.x*E.y-L.y*E.x)/I,U=-(R.x*L.y-R.y*L.x)/I;if(D<0||D>1||U<0||U>1)return!1;let B=_.start.z+R.z*D,G=b.start.z+E.z*U;return Si(B-G)?(M&&(M.start.copy(_.start).addScaledVector(R,D),M.end.copy(_.start).addScaledVector(R,D)),!0):!1}else return v.isDegenerateIntoPoint?m(S,v,M):y(v,S,M,T);else{if(S.isDegenerateIntoPoint)return v.isDegenerateIntoPoint?v.a.distanceToSquared(S.a)<H_?(M&&(M.start.copy(S.a),M.end.copy(S.a)),!0):!1:v.isDegenerateIntoSegment?m(v,S,M):g(v,S,M);if(v.isDegenerateIntoPoint)return g(S,v,M);if(v.isDegenerateIntoSegment)return y(S,v,M,T)}}return function(v,M=null,T=!1){this.needsUpdate&&this.update(),v.isExtendedTriangle?v.needsUpdate&&v.update():(i.copy(v),i.update(),v=i);let _=x(this,v,M,T);if(_!==void 0)return _;let b=this.plane,R=v.plane,E=R.distanceToPoint(this.a),L=R.distanceToPoint(this.b),I=R.distanceToPoint(this.c);Si(E)&&(E=0),Si(L)&&(L=0),Si(I)&&(I=0);let D=E*L,U=E*I;if(D>0&&U>0)return!1;let B=b.distanceToPoint(v.a),G=b.distanceToPoint(v.b),k=b.distanceToPoint(v.c);Si(B)&&(B=0),Si(G)&&(G=0),Si(k)&&(k=0);let J=B*G,X=B*k;if(J>0&&X>0)return!1;s.copy(b.normal),r.copy(R.normal);let j=s.cross(r),ct=0,Tt=Math.abs(j.x),$t=Math.abs(j.y);$t>Tt&&(Tt=$t,ct=1),Math.abs(j.z)>Tt&&(ct=2);let lt=oE[ct],wt=this.a[lt],Ft=this.b[lt],xt=this.c[lt],Ot=v.a[lt],Ue=v.b[lt],zt=v.c[lt];if(p(this,wt,Ft,xt,D,U,E,L,I,h,a))return f(this,v,M,T);if(p(v,Ot,Ue,zt,J,X,B,G,k,u,c))return f(this,v,M,T);if(h.y<h.x){let ne=h.y;h.y=h.x,h.x=ne,l.copy(a.start),a.start.copy(a.end),a.end.copy(l)}if(u.y<u.x){let ne=u.y;u.y=u.x,u.x=ne,l.copy(c.start),c.start.copy(c.end),c.end.copy(l)}return h.y<u.x||u.y<h.x?!1:(M&&(u.x>h.x?M.start.copy(c.start):M.start.copy(a.start),u.y<h.y?M.end.copy(c.end):M.end.copy(a.end)),!0)}})();Cn.prototype.distanceToPoint=(function(){let i=new C;return function(e){return this.closestPointToPoint(e,i),e.distanceTo(i)}})();Cn.prototype.distanceToTriangle=(function(){let i=new C,t=new C,e=["a","b","c"],n=new Yn,s=new Yn;return function(o,a=null,c=null){let l=a||c?n:null;if(this.intersectsTriangle(o,l,!0))return(a||c)&&(a&&l.getCenter(a),c&&l.getCenter(c)),0;let h=1/0;for(let u=0;u<3;u++){let f,d=e[u],p=o[d];this.closestPointToPoint(p,i),f=p.distanceToSquared(i),f<h&&(h=f,a&&a.copy(i),c&&c.copy(p));let y=this[d];o.closestPointToPoint(y,i),f=y.distanceToSquared(i),f<h&&(h=f,a&&a.copy(y),c&&c.copy(i))}for(let u=0;u<3;u++){let f=e[u],d=e[(u+1)%3];n.set(this[f],this[d]);for(let p=0;p<3;p++){let y=e[p],g=e[(p+1)%3];s.set(o[y],o[g]),uc(n,s,i,t);let m=i.distanceToSquared(t);m<h&&(h=m,a&&a.copy(i),c&&c.copy(t))}}return Math.sqrt(h)}})();var an=class{constructor(t,e,n){this.isOrientedBox=!0,this.min=new C,this.max=new C,this.matrix=new Ht,this.invMatrix=new Ht,this.points=new Array(8).fill().map(()=>new C),this.satAxes=new Array(3).fill().map(()=>new C),this.satBounds=new Array(3).fill().map(()=>new di),this.alignedSatBounds=new Array(3).fill().map(()=>new di),this.needsUpdate=!1,t&&this.min.copy(t),e&&this.max.copy(e),n&&this.matrix.copy(n)}set(t,e,n){this.min.copy(t),this.max.copy(e),this.matrix.copy(n),this.needsUpdate=!0}copy(t){this.min.copy(t.min),this.max.copy(t.max),this.matrix.copy(t.matrix),this.needsUpdate=!0}};an.prototype.update=(function(){return function(){let t=this.matrix,e=this.min,n=this.max,s=this.points;for(let l=0;l<=1;l++)for(let h=0;h<=1;h++)for(let u=0;u<=1;u++){let f=1*l|2*h|4*u,d=s[f];d.x=l?n.x:e.x,d.y=h?n.y:e.y,d.z=u?n.z:e.z,d.applyMatrix4(t)}let r=this.satBounds,o=this.satAxes,a=s[0];for(let l=0;l<3;l++){let h=o[l],u=r[l],f=1<<l,d=s[f];h.subVectors(a,d),u.setFromPoints(h,s)}let c=this.alignedSatBounds;c[0].setFromPointsField(s,"x"),c[1].setFromPointsField(s,"y"),c[2].setFromPointsField(s,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();an.prototype.intersectsBox=(function(){let i=new di;return function(e){this.needsUpdate&&this.update();let n=e.min,s=e.max,r=this.satBounds,o=this.satAxes,a=this.alignedSatBounds;if(i.min=n.x,i.max=s.x,a[0].isSeparated(i)||(i.min=n.y,i.max=s.y,a[1].isSeparated(i))||(i.min=n.z,i.max=s.z,a[2].isSeparated(i)))return!1;for(let c=0;c<3;c++){let l=o[c],h=r[c];if(i.setFromBox(l,e),h.isSeparated(i))return!1}return!0}})();an.prototype.intersectsTriangle=(function(){let i=new Cn,t=new Array(3),e=new di,n=new di,s=new C;return function(o){this.needsUpdate&&this.update(),o.isExtendedTriangle?o.needsUpdate&&o.update():(i.copy(o),i.update(),o=i);let a=this.satBounds,c=this.satAxes;t[0]=o.a,t[1]=o.b,t[2]=o.c;for(let f=0;f<3;f++){let d=a[f],p=c[f];if(e.setFromPoints(p,t),d.isSeparated(e))return!1}let l=o.satBounds,h=o.satAxes,u=this.points;for(let f=0;f<3;f++){let d=l[f],p=h[f];if(e.setFromPoints(p,u),d.isSeparated(e))return!1}for(let f=0;f<3;f++){let d=c[f];for(let p=0;p<4;p++){let y=h[p];if(s.crossVectors(d,y),e.setFromPoints(s,t),n.setFromPoints(s,u),e.isSeparated(n))return!1}}return!0}})();an.prototype.closestPointToPoint=(function(){return function(t,e){return this.needsUpdate&&this.update(),e.copy(t).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),e}})();an.prototype.distanceToPoint=(function(){let i=new C;return function(e){return this.closestPointToPoint(e,i),e.distanceTo(i)}})();an.prototype.distanceToBox=(function(){let i=["x","y","z"],t=new Array(12).fill().map(()=>new Yn),e=new Array(12).fill().map(()=>new Yn),n=new C,s=new C;return function(o,a=0,c=null,l=null){if(this.needsUpdate&&this.update(),this.intersectsBox(o))return(c||l)&&(o.getCenter(s),this.closestPointToPoint(s,n),o.clampPoint(n,s),c&&c.copy(n),l&&l.copy(s)),0;let h=a*a,u=o.min,f=o.max,d=this.points,p=1/0;for(let g=0;g<8;g++){let m=d[g];s.copy(m).clamp(u,f);let x=m.distanceToSquared(s);if(x<p&&(p=x,c&&c.copy(m),l&&l.copy(s),x<h))return Math.sqrt(x)}let y=0;for(let g=0;g<3;g++)for(let m=0;m<=1;m++)for(let x=0;x<=1;x++){let S=(g+1)%3,v=(g+2)%3,M=m<<S|x<<v,T=1<<g|m<<S|x<<v,_=d[M],b=d[T];t[y].set(_,b);let E=i[g],L=i[S],I=i[v],D=e[y],U=D.start,B=D.end;U[E]=u[E],U[L]=m?u[L]:f[L],U[I]=x?u[I]:f[I],B[E]=f[E],B[L]=m?u[L]:f[L],B[I]=x?u[I]:f[I],y++}for(let g=0;g<=1;g++)for(let m=0;m<=1;m++)for(let x=0;x<=1;x++){s.x=g?f.x:u.x,s.y=m?f.y:u.y,s.z=x?f.z:u.z,this.closestPointToPoint(s,n);let S=s.distanceToSquared(n);if(S<p&&(p=S,c&&c.copy(n),l&&l.copy(s),S<h))return Math.sqrt(S)}for(let g=0;g<12;g++){let m=t[g];for(let x=0;x<12;x++){let S=e[x];uc(m,S,n,s);let v=n.distanceToSquared(s);if(v<p&&(p=v,c&&c.copy(n),l&&l.copy(s),v<h))return Math.sqrt(v)}}return Math.sqrt(p)}})();var mp=class extends Zs{constructor(){super(()=>new Cn)}},$n=new mp;var fc=new C,gp=new C;function G_(i,t,e={},n=0,s=1/0){let r=n*n,o=s*s,a=1/0,c=null;if(i.shapecast({boundsTraverseOrder:h=>(fc.copy(t).clamp(h.min,h.max),fc.distanceToSquared(t)),intersectsBounds:(h,u,f)=>f<a&&f<o,intersectsTriangle:(h,u)=>{h.closestPointToPoint(t,fc);let f=t.distanceToSquared(fc);return f<a&&(gp.copy(fc),a=f,c=u),f<r}}),a===1/0)return null;let l=Math.sqrt(a);return e.point?e.point.copy(gp):e.point=gp.clone(),e.distance=l,e.faceIndex=c,e}var gu=parseInt("188")>=169,aE=parseInt("188")<=161,br=new C,Tr=new C,Er=new C,_u=new it,yu=new it,xu=new it,W_=new C,X_=new C,q_=new C,dc=new C;function cE(i,t,e,n,s,r,o,a){let c;if(r===_n?c=i.intersectTriangle(n,e,t,!0,s):c=i.intersectTriangle(t,e,n,r!==bn,s),c===null)return null;let l=i.origin.distanceTo(s);return l<o||l>a?null:{distance:l,point:s.clone()}}function Y_(i,t,e,n,s,r,o,a,c,l,h){br.fromBufferAttribute(t,r),Tr.fromBufferAttribute(t,o),Er.fromBufferAttribute(t,a);let u=cE(i,br,Tr,Er,dc,c,l,h);if(u){if(n){_u.fromBufferAttribute(n,r),yu.fromBufferAttribute(n,o),xu.fromBufferAttribute(n,a),u.uv=new it;let d=qn.getInterpolation(dc,br,Tr,Er,_u,yu,xu,u.uv);gu||(u.uv=d)}if(s){_u.fromBufferAttribute(s,r),yu.fromBufferAttribute(s,o),xu.fromBufferAttribute(s,a),u.uv1=new it;let d=qn.getInterpolation(dc,br,Tr,Er,_u,yu,xu,u.uv1);gu||(u.uv1=d),aE&&(u.uv2=u.uv1)}if(e){W_.fromBufferAttribute(e,r),X_.fromBufferAttribute(e,o),q_.fromBufferAttribute(e,a),u.normal=new C;let d=qn.getInterpolation(dc,br,Tr,Er,W_,X_,q_,u.normal);u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1),gu||(u.normal=d)}let f={a:r,b:o,c:a,normal:new C,materialIndex:0};if(qn.getNormal(br,Tr,Er,f.normal),u.face=f,u.faceIndex=r,gu){let d=new C;qn.getBarycoord(dc,br,Tr,Er,d),u.barycoord=d}}return u}function $_(i){return i&&i.isMaterial?i.side:i}function No(i,t,e,n,s,r,o){let a=n*3,c=a+0,l=a+1,h=a+2,{index:u,groups:f}=i;i.index&&(c=u.getX(c),l=u.getX(l),h=u.getX(h));let{position:d,normal:p,uv:y,uv1:g}=i.attributes;if(Array.isArray(t)){let m=n*3;for(let x=0,S=f.length;x<S;x++){let{start:v,count:M,materialIndex:T}=f[x];if(m>=v&&m<v+M){let _=$_(t[T]),b=Y_(e,d,p,y,g,c,l,h,_,r,o);if(b)if(b.faceIndex=n,b.face.materialIndex=T,s)s.push(b);else return b}}}else{let m=$_(t),x=Y_(e,d,p,y,g,c,l,h,m,r,o);if(x)if(x.faceIndex=n,x.face.materialIndex=0,s)s.push(x);else return x}return null}function Ke(i,t,e,n){let s=i.a,r=i.b,o=i.c,a=t,c=t+1,l=t+2;e&&(a=e.getX(a),c=e.getX(c),l=e.getX(l)),s.x=n.getX(a),s.y=n.getY(a),s.z=n.getZ(a),r.x=n.getX(c),r.y=n.getY(c),r.z=n.getZ(c),o.x=n.getX(l),o.y=n.getY(l),o.z=n.getZ(l)}function Z_(i,t,e,n,s,r,o,a){let{geometry:c,_indirectBuffer:l}=i;for(let h=n,u=n+s;h<u;h++)No(c,t,e,h,r,o,a)}function J_(i,t,e,n,s,r,o){let{geometry:a,_indirectBuffer:c}=i,l=1/0,h=null;for(let u=n,f=n+s;u<f;u++){let d;d=No(a,t,e,u,null,r,o),d&&d.distance<l&&(h=d,l=d.distance)}return h}function K_(i,t,e,n,s,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let h=i,u=t+i;h<u;h++){let f;if(f=h,Ke(o,f*3,c,l),o.needsUpdate=!0,n(o,f,s,r))return!0}return!1}function j_(i,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=i.geometry,n=e.index?e.index.array:null,s=e.attributes.position,r,o,a,c,l=0,h=i._roots;for(let f=0,d=h.length;f<d;f++)r=h[f],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),u(0,l),l+=r.byteLength;function u(f,d,p=!1){let y=f*2;if(_e(y,a)){let g=we(f,o),m=Le(y,a),x=1/0,S=1/0,v=1/0,M=-1/0,T=-1/0,_=-1/0;for(let b=3*g,R=3*(g+m);b<R;b++){let E=n[b],L=s.getX(E),I=s.getY(E),D=s.getZ(E);L<x&&(x=L),L>M&&(M=L),I<S&&(S=I),I>T&&(T=I),D<v&&(v=D),D>_&&(_=D)}return c[f+0]!==x||c[f+1]!==S||c[f+2]!==v||c[f+3]!==M||c[f+4]!==T||c[f+5]!==_?(c[f+0]=x,c[f+1]=S,c[f+2]=v,c[f+3]=M,c[f+4]=T,c[f+5]=_,!0):!1}else{let g=be(f),m=Te(f,o),x=p,S=!1,v=!1;if(t){if(!x){let E=g/8+d/32,L=m/8+d/32;S=t.has(E),v=t.has(L),x=!S&&!v}}else S=!0,v=!0;let M=x||S,T=x||v,_=!1;M&&(_=u(g,d,x));let b=!1;T&&(b=u(m,d,x));let R=_||b;if(R)for(let E=0;E<3;E++){let L=g+E,I=m+E,D=c[L],U=c[L+3],B=c[I],G=c[I+3];c[f+E]=D<B?D:B,c[f+E+3]=U>G?U:G}return R}}}function Fn(i,t,e,n,s){let r,o,a,c,l,h,u=1/e.direction.x,f=1/e.direction.y,d=1/e.direction.z,p=e.origin.x,y=e.origin.y,g=e.origin.z,m=t[i],x=t[i+3],S=t[i+1],v=t[i+3+1],M=t[i+2],T=t[i+3+2];return u>=0?(r=(m-p)*u,o=(x-p)*u):(r=(x-p)*u,o=(m-p)*u),f>=0?(a=(S-y)*f,c=(v-y)*f):(a=(v-y)*f,c=(S-y)*f),r>c||a>o||((a>r||isNaN(r))&&(r=a),(c<o||isNaN(o))&&(o=c),d>=0?(l=(M-g)*d,h=(T-g)*d):(l=(T-g)*d,h=(M-g)*d),r>h||l>o)?!1:((l>r||r!==r)&&(r=l),(h<o||o!==o)&&(o=h),r<=s&&o>=n)}function Q_(i,t,e,n,s,r,o,a){let{geometry:c,_indirectBuffer:l}=i;for(let h=n,u=n+s;h<u;h++){let f=l?l[h]:h;No(c,t,e,f,r,o,a)}}function ty(i,t,e,n,s,r,o){let{geometry:a,_indirectBuffer:c}=i,l=1/0,h=null;for(let u=n,f=n+s;u<f;u++){let d;d=No(a,t,e,c?c[u]:u,null,r,o),d&&d.distance<l&&(h=d,l=d.distance)}return h}function ey(i,t,e,n,s,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let h=i,u=t+i;h<u;h++){let f;if(f=e.resolveTriangleIndex(h),Ke(o,f*3,c,l),o.needsUpdate=!0,n(o,f,s,r))return!0}return!1}function ny(i,t,e,n,s,r,o){ue.setBuffer(i._roots[t]),Fn(0,ue.float32Array,n,r,o)&&_p(0,i,e,n,s,r,o),ue.clearBuffer()}function _p(i,t,e,n,s,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=ue,h=i*2;if(_e(h,c)){let f=we(i,l),d=Le(h,c);Z_(t,e,n,f,d,s,r,o)}else{let f=be(i);Fn(f,a,n,r,o)&&_p(f,t,e,n,s,r,o);let d=Te(i,l);Fn(d,a,n,r,o)&&_p(d,t,e,n,s,r,o)}}var lE=["x","y","z"];function iy(i,t,e,n,s,r){ue.setBuffer(i._roots[t]);let o=null;return Fn(0,ue.float32Array,n,s,r)&&(o=yp(0,i,e,n,s,r)),ue.clearBuffer(),o}function yp(i,t,e,n,s,r){let{float32Array:o,uint16Array:a,uint32Array:c}=ue,l=i*2;if(_e(l,a)){let u=we(i,c),f=Le(l,a);return J_(t,e,n,u,f,s,r)}else{let u=wo(i,c),f=lE[u],p=n.direction[f]>=0,y,g;p?(y=be(i),g=Te(i,c)):(y=Te(i,c),g=be(i));let x=Fn(y,o,n,s,r)?yp(y,t,e,n,s,r):null;if(x){let M=x.point[f];if(p?M<=o[g+u]:M>=o[g+u+3])return x}let v=Fn(g,o,n,s,r)?yp(g,t,e,n,s,r):null;return x&&v?x.distance<=v.distance?x:v:x||v||null}}var vu=new Re,Uo=new Cn,Fo=new Cn,pc=new Ht,sy=new an,Su=new an;function ry(i,t,e,n){ue.setBuffer(i._roots[t]);let s=xp(0,i,e,n);return ue.clearBuffer(),s}function xp(i,t,e,n,s=null){let{float32Array:r,uint16Array:o,uint32Array:a}=ue,c=i*2;if(s===null&&(e.boundingBox||e.computeBoundingBox(),sy.set(e.boundingBox.min,e.boundingBox.max,n),s=sy),_e(c,o)){let h=t.geometry,u=h.index,f=h.attributes.position,d=e.index,p=e.attributes.position,y=we(i,a),g=Le(c,o);if(pc.copy(n).invert(),e.boundsTree)return Be(i,r,Su),Su.matrix.copy(pc),Su.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:x=>Su.intersectsBox(x),intersectsTriangle:x=>{x.a.applyMatrix4(n),x.b.applyMatrix4(n),x.c.applyMatrix4(n),x.needsUpdate=!0;for(let S=y*3,v=(g+y)*3;S<v;S+=3)if(Ke(Fo,S,u,f),Fo.needsUpdate=!0,x.intersectsTriangle(Fo))return!0;return!1}});{let m=js(e);for(let x=y*3,S=(g+y)*3;x<S;x+=3){Ke(Uo,x,u,f),Uo.a.applyMatrix4(pc),Uo.b.applyMatrix4(pc),Uo.c.applyMatrix4(pc),Uo.needsUpdate=!0;for(let v=0,M=m*3;v<M;v+=3)if(Ke(Fo,v,d,p),Fo.needsUpdate=!0,Uo.intersectsTriangle(Fo))return!0}}}else{let h=be(i),u=Te(i,a);return Be(h,r,vu),!!(s.intersectsBox(vu)&&xp(h,t,e,n,s)||(Be(u,r,vu),s.intersectsBox(vu)&&xp(u,t,e,n,s)))}}var Mu=new Ht,vp=new an,mc=new an,hE=new C,uE=new C,fE=new C,dE=new C;function oy(i,t,e,n={},s={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),vp.set(t.boundingBox.min,t.boundingBox.max,e),vp.needsUpdate=!0;let a=i.geometry,c=a.attributes.position,l=a.index,h=t.attributes.position,u=t.index,f=$n.getPrimitive(),d=$n.getPrimitive(),p=hE,y=uE,g=null,m=null;s&&(g=fE,m=dE);let x=1/0,S=null,v=null;return Mu.copy(e).invert(),mc.matrix.copy(Mu),i.shapecast({boundsTraverseOrder:M=>vp.distanceToBox(M),intersectsBounds:(M,T,_)=>_<x&&_<o?(T&&(mc.min.copy(M.min),mc.max.copy(M.max),mc.needsUpdate=!0),!0):!1,intersectsRange:(M,T)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:b=>mc.distanceToBox(b),intersectsBounds:(b,R,E)=>E<x&&E<o,intersectsRange:(b,R)=>{for(let E=b,L=b+R;E<L;E++){Ke(d,3*E,u,h),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let I=M,D=M+T;I<D;I++){Ke(f,3*I,l,c),f.needsUpdate=!0;let U=f.distanceToTriangle(d,p,g);if(U<x&&(y.copy(p),m&&m.copy(g),x=U,S=I,v=E),U<r)return!0}}}});{let _=js(t);for(let b=0,R=_;b<R;b++){Ke(d,3*b,u,h),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let E=M,L=M+T;E<L;E++){Ke(f,3*E,l,c),f.needsUpdate=!0;let I=f.distanceToTriangle(d,p,g);if(I<x&&(y.copy(p),m&&m.copy(g),x=I,S=E,v=b),I<r)return!0}}}}}),$n.releasePrimitive(f),$n.releasePrimitive(d),x===1/0?null:(n.point?n.point.copy(y):n.point=y.clone(),n.distance=x,n.faceIndex=S,s&&(s.point?s.point.copy(m):s.point=m.clone(),s.point.applyMatrix4(Mu),y.applyMatrix4(Mu),s.distance=y.sub(s.point).length(),s.faceIndex=v),n)}function ay(i,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=i.geometry,n=e.index?e.index.array:null,s=e.attributes.position,r,o,a,c,l=0,h=i._roots;for(let f=0,d=h.length;f<d;f++)r=h[f],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),u(0,l),l+=r.byteLength;function u(f,d,p=!1){let y=f*2;if(_e(y,a)){let g=we(f,o),m=Le(y,a),x=1/0,S=1/0,v=1/0,M=-1/0,T=-1/0,_=-1/0;for(let b=g,R=g+m;b<R;b++){let E=3*i.resolveTriangleIndex(b);for(let L=0;L<3;L++){let I=E+L;I=n?n[I]:I;let D=s.getX(I),U=s.getY(I),B=s.getZ(I);D<x&&(x=D),D>M&&(M=D),U<S&&(S=U),U>T&&(T=U),B<v&&(v=B),B>_&&(_=B)}}return c[f+0]!==x||c[f+1]!==S||c[f+2]!==v||c[f+3]!==M||c[f+4]!==T||c[f+5]!==_?(c[f+0]=x,c[f+1]=S,c[f+2]=v,c[f+3]=M,c[f+4]=T,c[f+5]=_,!0):!1}else{let g=be(f),m=Te(f,o),x=p,S=!1,v=!1;if(t){if(!x){let E=g/8+d/32,L=m/8+d/32;S=t.has(E),v=t.has(L),x=!S&&!v}}else S=!0,v=!0;let M=x||S,T=x||v,_=!1;M&&(_=u(g,d,x));let b=!1;T&&(b=u(m,d,x));let R=_||b;if(R)for(let E=0;E<3;E++){let L=g+E,I=m+E,D=c[L],U=c[L+3],B=c[I],G=c[I+3];c[f+E]=D<B?D:B,c[f+E+3]=U>G?U:G}return R}}}function cy(i,t,e,n,s,r,o){ue.setBuffer(i._roots[t]),Fn(0,ue.float32Array,n,r,o)&&Sp(0,i,e,n,s,r,o),ue.clearBuffer()}function Sp(i,t,e,n,s,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=ue,h=i*2;if(_e(h,c)){let f=we(i,l),d=Le(h,c);Q_(t,e,n,f,d,s,r,o)}else{let f=be(i);Fn(f,a,n,r,o)&&Sp(f,t,e,n,s,r,o);let d=Te(i,l);Fn(d,a,n,r,o)&&Sp(d,t,e,n,s,r,o)}}var pE=["x","y","z"];function ly(i,t,e,n,s,r){ue.setBuffer(i._roots[t]);let o=null;return Fn(0,ue.float32Array,n,s,r)&&(o=Mp(0,i,e,n,s,r)),ue.clearBuffer(),o}function Mp(i,t,e,n,s,r){let{float32Array:o,uint16Array:a,uint32Array:c}=ue,l=i*2;if(_e(l,a)){let u=we(i,c),f=Le(l,a);return ty(t,e,n,u,f,s,r)}else{let u=wo(i,c),f=pE[u],p=n.direction[f]>=0,y,g;p?(y=be(i),g=Te(i,c)):(y=Te(i,c),g=be(i));let x=Fn(y,o,n,s,r)?Mp(y,t,e,n,s,r):null;if(x){let M=x.point[f];if(p?M<=o[g+u]:M>=o[g+u+3])return x}let v=Fn(g,o,n,s,r)?Mp(g,t,e,n,s,r):null;return x&&v?x.distance<=v.distance?x:v:x||v||null}}var bu=new Re,Oo=new Cn,Bo=new Cn,gc=new Ht,hy=new an,Tu=new an;function uy(i,t,e,n){ue.setBuffer(i._roots[t]);let s=bp(0,i,e,n);return ue.clearBuffer(),s}function bp(i,t,e,n,s=null){let{float32Array:r,uint16Array:o,uint32Array:a}=ue,c=i*2;if(s===null&&(e.boundingBox||e.computeBoundingBox(),hy.set(e.boundingBox.min,e.boundingBox.max,n),s=hy),_e(c,o)){let h=t.geometry,u=h.index,f=h.attributes.position,d=e.index,p=e.attributes.position,y=we(i,a),g=Le(c,o);if(gc.copy(n).invert(),e.boundsTree)return Be(i,r,Tu),Tu.matrix.copy(gc),Tu.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:x=>Tu.intersectsBox(x),intersectsTriangle:x=>{x.a.applyMatrix4(n),x.b.applyMatrix4(n),x.c.applyMatrix4(n),x.needsUpdate=!0;for(let S=y,v=g+y;S<v;S++)if(Ke(Bo,3*t.resolveTriangleIndex(S),u,f),Bo.needsUpdate=!0,x.intersectsTriangle(Bo))return!0;return!1}});{let m=js(e);for(let x=y,S=g+y;x<S;x++){let v=t.resolveTriangleIndex(x);Ke(Oo,3*v,u,f),Oo.a.applyMatrix4(gc),Oo.b.applyMatrix4(gc),Oo.c.applyMatrix4(gc),Oo.needsUpdate=!0;for(let M=0,T=m*3;M<T;M+=3)if(Ke(Bo,M,d,p),Bo.needsUpdate=!0,Oo.intersectsTriangle(Bo))return!0}}}else{let h=be(i),u=Te(i,a);return Be(h,r,bu),!!(s.intersectsBox(bu)&&bp(h,t,e,n,s)||(Be(u,r,bu),s.intersectsBox(bu)&&bp(u,t,e,n,s)))}}var Eu=new Ht,Tp=new an,_c=new an,mE=new C,gE=new C,_E=new C,yE=new C;function fy(i,t,e,n={},s={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),Tp.set(t.boundingBox.min,t.boundingBox.max,e),Tp.needsUpdate=!0;let a=i.geometry,c=a.attributes.position,l=a.index,h=t.attributes.position,u=t.index,f=$n.getPrimitive(),d=$n.getPrimitive(),p=mE,y=gE,g=null,m=null;s&&(g=_E,m=yE);let x=1/0,S=null,v=null;return Eu.copy(e).invert(),_c.matrix.copy(Eu),i.shapecast({boundsTraverseOrder:M=>Tp.distanceToBox(M),intersectsBounds:(M,T,_)=>_<x&&_<o?(T&&(_c.min.copy(M.min),_c.max.copy(M.max),_c.needsUpdate=!0),!0):!1,intersectsRange:(M,T)=>{if(t.boundsTree){let _=t.boundsTree;return _.shapecast({boundsTraverseOrder:b=>_c.distanceToBox(b),intersectsBounds:(b,R,E)=>E<x&&E<o,intersectsRange:(b,R)=>{for(let E=b,L=b+R;E<L;E++){let I=_.resolveTriangleIndex(E);Ke(d,3*I,u,h),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let D=M,U=M+T;D<U;D++){let B=i.resolveTriangleIndex(D);Ke(f,3*B,l,c),f.needsUpdate=!0;let G=f.distanceToTriangle(d,p,g);if(G<x&&(y.copy(p),m&&m.copy(g),x=G,S=D,v=E),G<r)return!0}}}})}else{let _=js(t);for(let b=0,R=_;b<R;b++){Ke(d,3*b,u,h),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let E=M,L=M+T;E<L;E++){let I=i.resolveTriangleIndex(E);Ke(f,3*I,l,c),f.needsUpdate=!0;let D=f.distanceToTriangle(d,p,g);if(D<x&&(y.copy(p),m&&m.copy(g),x=D,S=E,v=b),D<r)return!0}}}}}),$n.releasePrimitive(f),$n.releasePrimitive(d),x===1/0?null:(n.point?n.point.copy(y):n.point=y.clone(),n.distance=x,n.faceIndex=S,s&&(s.point?s.point.copy(m):s.point=m.clone(),s.point.applyMatrix4(Eu),y.applyMatrix4(Eu),s.distance=y.sub(s.point).length(),s.faceIndex=v),n)}function Ep(i,t,e){return i===null?null:(i.point.applyMatrix4(t.matrixWorld),i.distance=i.point.distanceTo(e.ray.origin),i.object=t,i)}var wu=new an,Au=new ys,dy=new C,py=new Ht,my=new C,wp=["getX","getY","getZ"],Cu=class i extends mu{static serialize(t,e={}){e={cloneBuffers:!0,...e};let n=t.geometry,s=t._roots,r=t._indirectBuffer,o=n.getIndex(),a={version:1,roots:null,index:null,indirectBuffer:null};return e.cloneBuffers?(a.roots=s.map(c=>c.slice()),a.index=o?o.array.slice():null,a.indirectBuffer=r?r.slice():null):(a.roots=s,a.index=o?o.array:null,a.indirectBuffer=r),a}static deserialize(t,e,n={}){n={setIndex:!0,indirect:!!t.indirectBuffer,...n};let{index:s,roots:r,indirectBuffer:o}=t;t.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),c(r));let a=new i(e,{...n,[cc]:!0});if(a._roots=r,a._indirectBuffer=o||null,n.setIndex){let l=e.getIndex();if(l===null){let h=new Ye(t.index,1,!1);e.setIndex(h)}else l.array!==s&&(l.array.set(s),l.needsUpdate=!0)}return a;function c(l){for(let h=0;h<l.length;h++){let u=l[h],f=new Uint32Array(u),d=new Uint16Array(u);for(let p=0,y=u.byteLength/32;p<y;p++){let g=8*p,m=2*g;_e(m,d)||(f[g+6]=f[g+6]/8-p)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}shiftTriangleOffsets(t){return super.shiftPrimitiveOffsets(t)}writePrimitiveBounds(t,e,n){let s=this.geometry,r=this._indirectBuffer,o=s.attributes.position,a=s.index?s.index.array:null,l=(r?r[t]:t)*3,h=l+0,u=l+1,f=l+2;a&&(h=a[h],u=a[u],f=a[f]);for(let d=0;d<3;d++){let p=o[wp[d]](h),y=o[wp[d]](u),g=o[wp[d]](f),m=p;y<m&&(m=y),g<m&&(m=g);let x=p;y>x&&(x=y),g>x&&(x=g),e[n+d]=m,e[n+d+3]=x}return e}computePrimitiveBounds(t,e,n){let s=this.geometry,r=this._indirectBuffer,o=s.attributes.position,a=s.index?s.index.array:null,c=o.normalized;if(t<0||e+t-n.offset>n.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let l=o.array,h=o.offset||0,u=3;o.isInterleavedBufferAttribute&&(u=o.data.stride);let f=["getX","getY","getZ"],d=n.offset;for(let p=t,y=t+e;p<y;p++){let m=(r?r[p]:p)*3,x=(p-d)*6,S=m+0,v=m+1,M=m+2;a&&(S=a[S],v=a[v],M=a[M]),c||(S=S*u+h,v=v*u+h,M=M*u+h);for(let T=0;T<3;T++){let _,b,R;c?(_=o[f[T]](S),b=o[f[T]](v),R=o[f[T]](M)):(_=l[S+T],b=l[v+T],R=l[M+T]);let E=_;b<E&&(E=b),R<E&&(E=R);let L=_;b>L&&(L=b),R>L&&(L=R);let I=(L-E)/2,D=T*2;n[x+D+0]=E+I,n[x+D+1]=I+(Math.abs(E)+I)*Eo}}return n}raycastObject3D(t,e,n=[]){let{material:s}=t;if(s===void 0)return;py.copy(t.matrixWorld).invert(),Au.copy(e.ray).applyMatrix4(py),my.setFromMatrixScale(t.matrixWorld),dy.copy(Au.direction).multiply(my);let r=dy.length(),o=e.near/r,a=e.far/r;if(e.firstHitOnly===!0){let c=this.raycastFirst(Au,s,o,a);c=Ep(c,t,e),c&&n.push(c)}else{let c=this.raycast(Au,s,o,a);for(let l=0,h=c.length;l<h;l++){let u=Ep(c[l],t,e);u&&n.push(u)}}return n}refit(t=null){return(this.indirect?ay:j_)(this,t)}raycast(t,e=Ni,n=0,s=1/0){let r=this._roots,o=[],a=this.indirect?cy:ny;for(let c=0,l=r.length;c<l;c++)a(this,c,e,t,o,n,s);return o}raycastFirst(t,e=Ni,n=0,s=1/0){let r=this._roots,o=null,a=this.indirect?ly:iy;for(let c=0,l=r.length;c<l;c++){let h=a(this,c,e,t,n,s);h!=null&&(o==null||h.distance<o.distance)&&(o=h)}return o}intersectsGeometry(t,e){let n=!1,s=this._roots,r=this.indirect?uy:ry;for(let o=0,a=s.length;o<a&&(n=r(this,o,t,e),!n);o++);return n}shapecast(t){let e=$n.getPrimitive(),n=super.shapecast({...t,intersectsPrimitive:t.intersectsTriangle,scratchPrimitive:e,iterate:this.indirect?ey:K_});return $n.releasePrimitive(e),n}bvhcast(t,e,n){let{intersectsRanges:s,intersectsTriangles:r}=n,o=$n.getPrimitive(),a=this.geometry.index,c=this.geometry.attributes.position,l=$n.getPrimitive(),h=t.geometry.index,u=t.geometry.attributes.position;if(r){if(!(t instanceof i))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let f=(d,p,y,g,m,x,S,v)=>{for(let M=y,T=y+g;M<T;M++){let _=t.resolveTriangleIndex(M);Ke(l,_*3,h,u),l.a.applyMatrix4(e),l.b.applyMatrix4(e),l.c.applyMatrix4(e),l.needsUpdate=!0;for(let b=d,R=d+p;b<R;b++){let E=this.resolveTriangleIndex(b);if(Ke(o,E*3,a,c),o.needsUpdate=!0,r(o,l,E,_,m,x,S,v))return!0}}return!1};if(s){let d=s;s=function(p,y,g,m,x,S,v,M){return d(p,y,g,m,x,S,v,M)?!0:f(p,y,g,m,x,S,v,M)}}else s=f}return super.bvhcast(t,e,{intersectsRanges:s})}intersectsBox(t,e){return wu.set(t.min,t.max,e),wu.needsUpdate=!0,this.shapecast({intersectsBounds:n=>wu.intersectsBox(n),intersectsTriangle:n=>wu.intersectsTriangle(n)})}intersectsSphere(t){return this.shapecast({intersectsBounds:e=>t.intersectsBox(e),intersectsTriangle:e=>e.intersectsSphere(t)})}closestPointToGeometry(t,e,n={},s={},r=0,o=1/0){return(this.indirect?fy:oy)(this,t,e,n,s,r,o)}closestPointToPoint(t,e={},n=0,s=1/0){return G_(this,t,e,n,s)}};function _y(i){let t=new DataView(i),e=t.getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,e))),s=4+e;s+=(4-s%4)%4;let r={};for(let o of n.groups){let a=new Int16Array(i,s,o.v*3);s+=o.v*6,s+=(4-s%4)%4;let c=new Int8Array(i,s,o.v*4);s+=o.v*4;let l=new Uint8Array(i,s,o.v*4);s+=o.v*4;let h=o.v>65535?new Uint32Array(i,s,o.i):new Uint16Array(i,s,o.i);s+=o.i*(o.v>65535?4:2),s+=(4-s%4)%4;let u=new Float32Array(o.v*3);for(let d=0;d<u.length;d++)u[d]=a[d]*o.scale+o.origin[d%3];let f=new nn;f.setAttribute("position",new Ye(u,3)),f.setAttribute("normal",new Ye(c,4,!0)),f.setAttribute("aMat",new Ye(l,4,!1)),f.setIndex(new Ye(h,1)),r[o.name]=f}return n.route=w_(n.path),{meta:n,geos:r}}var Ap=new ys,gy=new qn,Ru=class{constructor(t){this.geo=t,this.bvh=new Cu(t,{indirect:!0,maxLeafSize:8}),this.ix=t.index.array,this.pos=t.attributes.position,this.mat=t.attributes.aMat.array,this.h={point:new C,normal:new C,distance:0,mat:0},this.c={point:new C,normal:new C,distance:0,mat:0},this.tmp={}}info(t,e,n){gy.setFromAttributeAndIndices(this.pos,this.ix[e*3],this.ix[e*3+1],this.ix[e*3+2]),gy.getNormal(t.normal),n&&t.normal.dot(n)>0&&t.normal.negate(),t.mat=this.mat[this.ix[e*3]*4]}ray(t,e,n){Ap.origin.copy(t),Ap.direction.copy(e);let s=this.bvh.raycastFirst(Ap,bn,0,n);return s?(this.h.point.copy(s.point),this.h.distance=s.distance,this.info(this.h,s.faceIndex,e),this.h):null}closest(t,e){let n=this.bvh.closestPointToPoint(t,this.tmp,0,e);return!n||n.distance>e?null:(this.c.point.copy(n.point),this.c.distance=n.distance,this.info(this.c,n.faceIndex),this.c)}};var Cp=["engine","rumble","wind","train","scrape"],yy=["launch","ignite","boom","crash","bump1","bump2","bump3","land","splash","whoosh","lighter","exhale","toss","cloth","sip","clap","guitar","snore","party","thud","click"],Pu=class{constructor(){this.buf={},this.loops={},this.vol=.8,this.ctx=null,this.raw={},this.live=new Set}preload(){return Promise.all([...Cp,...yy].map(async t=>{try{this.raw[t]=await(await fetch(`assets/sfx/${t}.mp3`)).arrayBuffer(),this.ctx&&await this.decode(t)}catch{}}))}async decode(t){if(this.buf[t]||!this.raw[t])return;let e=this.raw[t];this.raw[t]=null;try{this.buf[t]=await this.ctx.decodeAudioData(e),Cp.includes(t)&&this.startLoop(t)}catch{}}unlock(){if(this.ctx){this.ctx.state!=="running"&&this.ctx.resume();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.ctx=new t({latencyHint:"interactive"});this.master=e.createGain(),this.master.gain.value=this.vol;let n=e.createDynamicsCompressor();n.threshold.value=-14,n.ratio.value=5,n.attack.value=.003,n.release.value=.18,this.master.connect(n).connect(e.destination);let s=Math.round(e.sampleRate*1.3),r=e.createBuffer(2,s,e.sampleRate);for(let o=0;o<2;o++){let a=r.getChannelData(o),c=0;for(let l=0;l<s;l++){let h=l/s;c+=(Math.random()*2-1-c)*(.55-.4*h),a[l]=c*Math.pow(1-h,3.2)*(l<300?l/300:1)}}this.verb=e.createConvolver(),this.verb.buffer=r,this.wet=e.createGain(),this.wet.gain.value=0,this.bus=e.createGain(),this.bus.connect(this.master),this.bus.connect(this.verb),this.verb.connect(this.wet).connect(this.master);for(let o of[...Cp,...yy])this.decode(o)}startLoop(t){let e=this.ctx,n=e.createBufferSource(),s=e.createGain(),r=e.createBiquadFilter();n.buffer=this.buf[t],n.loop=!0,n.loopStart=.1,n.loopEnd=.1+this.len[t],r.type="lowpass",r.frequency.value=18e3,s.gain.value=0,n.connect(r).connect(s).connect(this.bus),n.start(0,.1+Math.random()),this.loops[t]={s:n,g:s,f:r}}len={engine:6,rumble:5,wind:8,train:6,scrape:1.9};loop(t,e,n=1,s=18e3,r=.04){let o=this.loops[t];if(!o)return;let a=this.ctx.currentTime;o.g.gain.setTargetAtTime(e,a,r),o.s.playbackRate.setTargetAtTime(n,a,.08),o.f.frequency.setTargetAtTime(s,a,.06)}play(t,e=1,n=1,s=0,r){let o=this.buf[t];if(!o||this.ctx.state!=="running")return;let a=this.ctx,c=a.createBufferSource(),l=a.createGain();c.buffer=o,c.playbackRate.value=n,l.gain.value=e;let h=c.connect(l);if(s&&a.createStereoPanner){let f=a.createStereoPanner();f.pan.value=Math.max(-.8,Math.min(.8,s)),h=h.connect(f)}h.connect(t==="click"?this.master:this.bus),c.start(0,t==="whoosh"?.13:0);let u={s:c,g:l,tag:r};this.live.add(u),c.onended=()=>this.live.delete(u)}cut(t){for(let e of this.live)e.tag===t&&(e.g.gain.setTargetAtTime(0,this.ctx.currentTime,.05),e.s.stop(this.ctx.currentTime+.3))}volume(t){this.vol=t,this.ctx&&this.master.gain.setTargetAtTime(t*t*1.3,this.ctx.currentTime,.03)}room(t){this.ctx&&this.wet.gain.setTargetAtTime(t,this.ctx.currentTime,.15)}hush(){for(let t in this.loops)this.loop(t,0,1,18e3,.08)}suspend(t){this.ctx&&(t?this.ctx.suspend():this.ctx.resume())}};var ko=(i,t,e)=>Math.max(t,Math.min(e,i)),Iu=class{constructor(t,e){this.k=new Set,this.on=e,this.canvas=t,this.touch=matchMedia("(pointer: coarse)").matches,this.plane=!0,this.active=!1,this.look={x:0,y:0,idle:9},addEventListener("keydown",n=>{n.target.tagName==="INPUT"||n.ctrlKey||n.metaKey||n.altKey||(this.active&&["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(n.code)&&n.preventDefault(),!n.repeat&&(this.k.add(n.code),this.touch&&(this.touch=!1,e.device?.()),e.key?.(n.code,n)))}),addEventListener("keyup",n=>this.k.delete(n.code)),addEventListener("blur",()=>this.clear()),addEventListener("contextmenu",n=>{this.active&&n.preventDefault()}),addEventListener("pointermove",n=>{if(n.pointerType!=="mouse"||!this.active||this.touch)return;let s=this.look;s.x=ko(s.x+ko(n.movementX,-60,60)*.0016,-.6,.6),s.y=ko(s.y-ko(n.movementY,-60,60)*.0012,-.35,.35),s.idle=0}),this.pad={x:0,y:0,go:!1},this.initTouch()}release(){this.clear()}clear(){this.k.clear(),Object.assign(this.pad,{x:0,y:0,go:!1}),Object.assign(this.look,{x:0,y:0}),document.getElementById("tGo").classList.remove("on")}initTouch(){let t=document.getElementById("touch"),e=document.getElementById("stick"),n=e.firstElementChild,s=document.getElementById("tGo"),r=54,o=null,a=null,c=0,l=0;t.addEventListener("pointerdown",u=>{if(u.pointerType==="mouse"){this.touch=!1,this.on.device?.();return}this.touch||(this.touch=!0,this.on.device?.()),u.preventDefault(),this.on.tap?.();try{t.setPointerCapture(u.pointerId)}catch{}u.clientX>innerWidth*.55?(a=u.pointerId,this.pad.go=!0,s.classList.add("on")):o===null&&(o=u.pointerId,c=u.clientX,l=u.clientY,e.style.cssText=`left:${c}px;top:${l}px;opacity:1`,n.style.transform="")}),t.addEventListener("pointermove",u=>{if(u.pointerId!==o)return;let f=u.clientX-c,d=u.clientY-l,p=Math.hypot(f,d);p>r*1.35&&(c+=f*(1-r*1.35/p),l+=d*(1-r*1.35/p),e.style.left=c+"px",e.style.top=l+"px");let y=Math.min(1,p/r)/(p||1);f*=y,d*=y,n.style.transform=`translate(${f*r}px,${d*r}px)`;let g=m=>Math.abs(m)<.16?0:Math.sign(m)*Math.pow((Math.abs(m)-.16)/.84,1.3);this.pad.x=g(f),this.pad.y=g(d)});let h=u=>{u.pointerId===o&&(o=null,this.pad.x=this.pad.y=0,e.style.cssText="",n.style.transform=""),u.pointerId===a&&(a=null,this.pad.go=!1,s.classList.remove("on"))};t.addEventListener("pointerup",h),t.addEventListener("pointercancel",h)}read(){let t=this.k,e=this.pad,n=(...c)=>c.some(l=>t.has(l))?1:0,s=n("ArrowRight","KeyD")-n("ArrowLeft","KeyA")+e.x,r=n("ArrowDown","KeyS")-n("ArrowUp","KeyW")+e.y,o=!!n("Space")||e.go,a=navigator.getGamepads?.()[0];if(a){let c=l=>Math.abs(l)<.16?0:Math.sign(l)*Math.pow((Math.abs(l)-.16)/.84,1.3);s+=c(a.axes[0]),r+=c(a.axes[1]),o||=a.buttons[7]?.value>.2||a.buttons[0]?.pressed;for(let[l,h]of[[9,"Escape"],[8,"KeyR"],[3,"KeyE"]]){let u=a.buttons[l]?.pressed;u&&!this["g"+l]&&this.on.key?.(h),this["g"+l]=u}}return{x:ko(s,-1,1),y:ko(this.plane?r:-r,-1,1),go:o}}};var xy="one-way-trip.v1",vy=()=>({scrap:0,best:{},skins:["standard"],emotes:["smoke","wave"],skin:"standard",emote:"smoke",name:"",v:2,open:0,set:{vol:80,plane:!0,shake:!0,guide:!0,sharp:!1},runs:0}),ws=(()=>{let i=vy();try{let t=JSON.parse(localStorage.getItem(xy));t&&typeof t=="object"&&(i={...i,...t,set:{...i.set,...t.set}},t.v!==2&&(i.open=Object.keys(t.best||{}).length,i.best={},i.v=2))}catch{}return Array.isArray(i.skins)||(i.skins=["standard"]),Array.isArray(i.emotes)||(i.emotes=["smoke","wave"]),Number.isFinite(i.scrap)||(i.scrap=0),(typeof i.best!="object"||!i.best)&&(i.best={}),{d:i,write(){try{localStorage.setItem(xy,JSON.stringify(i))}catch{}},wipe(){let t=i.set;for(let e in i)delete i[e];Object.assign(i,vy(),{set:t}),this.write()}}})();var Rp=class{constructor(){this.encoder=new TextEncoder,this._pieces=[],this._parts=[]}append_buffer(t){this.flush(),this._parts.push(t)}append(t){this._pieces.push(t)}flush(){if(this._pieces.length>0){let t=new Uint8Array(this._pieces);this._parts.push(t),this._pieces=[]}}toArrayBuffer(){let t=[];for(let e of this._parts)t.push(e);return xE(t).buffer}};function xE(i){let t=0;for(let s of i)t+=s.byteLength;let e=new Uint8Array(t),n=0;for(let s of i){let r=new Uint8Array(s.buffer,s.byteOffset,s.byteLength);e.set(r,n),n+=s.byteLength}return e}function Lp(i){return new Pp(i).unpack()}function Dp(i){let t=new Ip,e=t.pack(i);return e instanceof Promise?e.then(()=>t.getBuffer()):t.getBuffer()}var Pp=class{constructor(t){this.index=0,this.dataBuffer=t,this.dataView=new Uint8Array(this.dataBuffer),this.length=this.dataBuffer.byteLength}unpack(){let t=this.unpack_uint8();if(t<128)return t;if((t^224)<32)return(t^224)-32;let e;if((e=t^160)<=15)return this.unpack_raw(e);if((e=t^176)<=15)return this.unpack_string(e);if((e=t^144)<=15)return this.unpack_array(e);if((e=t^128)<=15)return this.unpack_map(e);switch(t){case 192:return null;case 193:return;case 194:return!1;case 195:return!0;case 202:return this.unpack_float();case 203:return this.unpack_double();case 204:return this.unpack_uint8();case 205:return this.unpack_uint16();case 206:return this.unpack_uint32();case 207:return this.unpack_uint64();case 208:return this.unpack_int8();case 209:return this.unpack_int16();case 210:return this.unpack_int32();case 211:return this.unpack_int64();case 212:return;case 213:return;case 214:return;case 215:return;case 216:return e=this.unpack_uint16(),this.unpack_string(e);case 217:return e=this.unpack_uint32(),this.unpack_string(e);case 218:return e=this.unpack_uint16(),this.unpack_raw(e);case 219:return e=this.unpack_uint32(),this.unpack_raw(e);case 220:return e=this.unpack_uint16(),this.unpack_array(e);case 221:return e=this.unpack_uint32(),this.unpack_array(e);case 222:return e=this.unpack_uint16(),this.unpack_map(e);case 223:return e=this.unpack_uint32(),this.unpack_map(e)}}unpack_uint8(){let t=this.dataView[this.index]&255;return this.index++,t}unpack_uint16(){let t=this.read(2),e=(t[0]&255)*256+(t[1]&255);return this.index+=2,e}unpack_uint32(){let t=this.read(4),e=((t[0]*256+t[1])*256+t[2])*256+t[3];return this.index+=4,e}unpack_uint64(){let t=this.read(8),e=((((((t[0]*256+t[1])*256+t[2])*256+t[3])*256+t[4])*256+t[5])*256+t[6])*256+t[7];return this.index+=8,e}unpack_int8(){let t=this.unpack_uint8();return t<128?t:t-256}unpack_int16(){let t=this.unpack_uint16();return t<32768?t:t-65536}unpack_int32(){let t=this.unpack_uint32();return t<2**31?t:t-2**32}unpack_int64(){let t=this.unpack_uint64();return t<2**63?t:t-2**64}unpack_raw(t){if(this.length<this.index+t)throw new Error(`BinaryPackFailure: index is out of range ${this.index} ${t} ${this.length}`);let e=this.dataBuffer.slice(this.index,this.index+t);return this.index+=t,e}unpack_string(t){let e=this.read(t),n=0,s="",r,o;for(;n<t;)r=e[n],r<160?(o=r,n++):(r^192)<32?(o=(r&31)<<6|e[n+1]&63,n+=2):(r^224)<16?(o=(r&15)<<12|(e[n+1]&63)<<6|e[n+2]&63,n+=3):(o=(r&7)<<18|(e[n+1]&63)<<12|(e[n+2]&63)<<6|e[n+3]&63,n+=4),s+=String.fromCodePoint(o);return this.index+=t,s}unpack_array(t){let e=new Array(t);for(let n=0;n<t;n++)e[n]=this.unpack();return e}unpack_map(t){let e={};for(let n=0;n<t;n++){let s=this.unpack();e[s]=this.unpack()}return e}unpack_float(){let t=this.unpack_uint32(),e=t>>31,n=(t>>23&255)-127,s=t&8388607|8388608;return(e===0?1:-1)*s*2**(n-23)}unpack_double(){let t=this.unpack_uint32(),e=this.unpack_uint32(),n=t>>31,s=(t>>20&2047)-1023,o=(t&1048575|1048576)*2**(s-20)+e*2**(s-52);return(n===0?1:-1)*o}read(t){let e=this.index;if(e+t<=this.length)return this.dataView.subarray(e,e+t);throw new Error("BinaryPackFailure: read index out of range")}},Ip=class{getBuffer(){return this._bufferBuilder.toArrayBuffer()}pack(t){if(typeof t=="string")this.pack_string(t);else if(typeof t=="number")Math.floor(t)===t?this.pack_integer(t):this.pack_double(t);else if(typeof t=="boolean")t===!0?this._bufferBuilder.append(195):t===!1&&this._bufferBuilder.append(194);else if(t===void 0)this._bufferBuilder.append(192);else if(typeof t=="object")if(t===null)this._bufferBuilder.append(192);else{let e=t.constructor;if(t instanceof Array){let n=this.pack_array(t);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else if(t instanceof ArrayBuffer)this.pack_bin(new Uint8Array(t));else if("BYTES_PER_ELEMENT"in t){let n=t;this.pack_bin(new Uint8Array(n.buffer,n.byteOffset,n.byteLength))}else if(t instanceof Date)this.pack_string(t.toString());else{if(t instanceof Blob)return t.arrayBuffer().then(n=>{this.pack_bin(new Uint8Array(n)),this._bufferBuilder.flush()});if(e==Object||e.toString().startsWith("class")){let n=this.pack_object(t);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else throw new Error(`Type "${e.toString()}" not yet supported`)}}else throw new Error(`Type "${typeof t}" not yet supported`);this._bufferBuilder.flush()}pack_bin(t){let e=t.length;if(e<=15)this.pack_uint8(160+e);else if(e<=65535)this._bufferBuilder.append(218),this.pack_uint16(e);else if(e<=4294967295)this._bufferBuilder.append(219),this.pack_uint32(e);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(t)}pack_string(t){let e=this._textEncoder.encode(t),n=e.length;if(n<=15)this.pack_uint8(176+n);else if(n<=65535)this._bufferBuilder.append(216),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(217),this.pack_uint32(n);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(e)}pack_array(t){let e=t.length;if(e<=15)this.pack_uint8(144+e);else if(e<=65535)this._bufferBuilder.append(220),this.pack_uint16(e);else if(e<=4294967295)this._bufferBuilder.append(221),this.pack_uint32(e);else throw new Error("Invalid length");let n=s=>{if(s<e){let r=this.pack(t[s]);return r instanceof Promise?r.then(()=>n(s+1)):n(s+1)}};return n(0)}pack_integer(t){if(t>=-32&&t<=127)this._bufferBuilder.append(t&255);else if(t>=0&&t<=255)this._bufferBuilder.append(204),this.pack_uint8(t);else if(t>=-128&&t<=127)this._bufferBuilder.append(208),this.pack_int8(t);else if(t>=0&&t<=65535)this._bufferBuilder.append(205),this.pack_uint16(t);else if(t>=-32768&&t<=32767)this._bufferBuilder.append(209),this.pack_int16(t);else if(t>=0&&t<=4294967295)this._bufferBuilder.append(206),this.pack_uint32(t);else if(t>=-2147483648&&t<=2147483647)this._bufferBuilder.append(210),this.pack_int32(t);else if(t>=-9223372036854776e3&&t<=9223372036854776e3)this._bufferBuilder.append(211),this.pack_int64(t);else if(t>=0&&t<=18446744073709552e3)this._bufferBuilder.append(207),this.pack_uint64(t);else throw new Error("Invalid integer")}pack_double(t){let e=0;t<0&&(e=1,t=-t);let n=Math.floor(Math.log(t)/Math.LN2),s=t/2**n-1,r=Math.floor(s*2**52),o=2**32,a=e<<31|n+1023<<20|r/o&1048575,c=r%o;this._bufferBuilder.append(203),this.pack_int32(a),this.pack_int32(c)}pack_object(t){let e=Object.keys(t),n=e.length;if(n<=15)this.pack_uint8(128+n);else if(n<=65535)this._bufferBuilder.append(222),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(223),this.pack_uint32(n);else throw new Error("Invalid length");let s=r=>{if(r<e.length){let o=e[r];if(t.hasOwnProperty(o)){this.pack(o);let a=this.pack(t[o]);if(a instanceof Promise)return a.then(()=>s(r+1))}return s(r+1)}};return s(0)}pack_uint8(t){this._bufferBuilder.append(t)}pack_uint16(t){this._bufferBuilder.append(t>>8),this._bufferBuilder.append(t&255)}pack_uint32(t){let e=t&4294967295;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255)}pack_uint64(t){let e=t/4294967296,n=t%2**32;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}pack_int8(t){this._bufferBuilder.append(t&255)}pack_int16(t){this._bufferBuilder.append((t&65280)>>8),this._bufferBuilder.append(t&255)}pack_int32(t){this._bufferBuilder.append(t>>>24&255),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255)}pack_int64(t){let e=Math.floor(t/4294967296),n=t%2**32;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}constructor(){this._bufferBuilder=new Rp,this._textEncoder=new TextEncoder}};var My=!0,by=!0;function zo(i,t,e){let n=i.match(t);return n&&n.length>=e&&parseFloat(n[e],10)}function ss(i,t,e){if(!i.RTCPeerConnection)return;if(!Object.getOwnPropertyDescriptor(EventTarget.prototype,"addEventListener").writable){yc("Unable to polyfill events");return}let s=i.RTCPeerConnection.prototype,r=s.addEventListener;s.addEventListener=function(a,c){if(a!==t)return r.apply(this,arguments);let l=h=>{let u=e(h);u&&(c.handleEvent?c.handleEvent(u):c(u))};return this._eventMap=this._eventMap||{},this._eventMap[t]||(this._eventMap[t]=new Map),this._eventMap[t].set(c,l),r.apply(this,[a,l])};let o=s.removeEventListener;s.removeEventListener=function(a,c){if(a!==t||!this._eventMap||!this._eventMap[t])return o.apply(this,arguments);if(!this._eventMap[t].has(c))return o.apply(this,arguments);let l=this._eventMap[t].get(c);return this._eventMap[t].delete(c),this._eventMap[t].size===0&&delete this._eventMap[t],Object.keys(this._eventMap).length===0&&delete this._eventMap,o.apply(this,[a,l])},Object.defineProperty(s,"on"+t,{get(){return this["_on"+t]},set(a){this["_on"+t]&&(this.removeEventListener(t,this["_on"+t]),delete this["_on"+t]),a&&this.addEventListener(t,this["_on"+t]=a)},enumerable:!0,configurable:!0})}function Ty(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(My=i,i?"adapter.js logging disabled":"adapter.js logging enabled")}function Ey(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(by=!i,"adapter.js deprecation warnings "+(i?"disabled":"enabled"))}function yc(){if(typeof window=="object"){if(My)return;typeof console<"u"&&typeof console.log=="function"&&console.log.apply(console,arguments)}}function Vo(i,t){by&&console.warn(i+" is deprecated, please use "+t+" instead.")}function wy(i){let t={browser:null,version:null};if(typeof i>"u"||!i.navigator||!i.navigator.userAgent)return t.browser="Not a browser.",t;let{navigator:e}=i;if(e.userAgentData&&e.userAgentData.brands){let n=e.userAgentData.brands.find(s=>s.brand==="Chromium");if(n){let s=parseInt(n.version,10);if(s>=90)return{browser:"chrome",version:s}}}if(e.mozGetUserMedia)t.browser="firefox",t.version=parseInt(zo(e.userAgent,/Firefox\/(\d+)\./,1));else if(e.webkitGetUserMedia||i.isSecureContext===!1&&i.webkitRTCPeerConnection)t.browser="chrome",t.version=parseInt(zo(e.userAgent,/Chrom(e|ium)\/(\d+)\./,2))||null;else if(i.RTCPeerConnection&&e.userAgent.match(/AppleWebKit\/(\d+)\./))t.browser="safari",t.version=parseInt(zo(e.userAgent,/AppleWebKit\/(\d+)\./,1)),t.supportsUnifiedPlan=i.RTCRtpTransceiver&&"currentDirection"in i.RTCRtpTransceiver.prototype,t._safariVersion=zo(e.userAgent,/Version\/(\d+(\.?\d+))/,1);else return t.browser="Not a supported browser.",t;return t}function Sy(i){return Object.prototype.toString.call(i)==="[object Object]"}function Up(i){return Sy(i)?Object.keys(i).reduce(function(t,e){let n=Sy(i[e]),s=n?Up(i[e]):i[e],r=n&&!Object.keys(s).length;return s===void 0||r?t:Object.assign(t,{[e]:s})},{}):i}function Np(i,t,e){!t||e.has(t.id)||(e.set(t.id,t),Object.keys(t).forEach(n=>{n.endsWith("Id")?Np(i,i.get(t[n]),e):n.endsWith("Ids")&&t[n].forEach(s=>{Np(i,i.get(s),e)})}))}function Fp(i,t,e){let n=e?"outbound-rtp":"inbound-rtp",s=new Map;if(t===null)return s;let r=[];return i.forEach(o=>{o.type==="track"&&o.trackIdentifier===t.id&&r.push(o)}),r.forEach(o=>{i.forEach(a=>{a.type===n&&a.trackId===o.id&&Np(i,a,s)})}),s}var Nu={};zc(Nu,{fixNegotiationNeeded:()=>Hp,shimAddTrackRemoveTrack:()=>Vp,shimAddTrackRemoveTrackWithNative:()=>Cy,shimGetSendersWithDtmf:()=>kp,shimGetUserMedia:()=>Lu,shimMediaStream:()=>Op,shimOnTrack:()=>Bp,shimPeerConnection:()=>Du,shimSenderReceiverGetStats:()=>zp});var Ay=yc;function Lu(i,t){if(t.version>=64)return;let e=i&&i.navigator;if(!e.mediaDevices)return;let n=function(a){if(typeof a!="object"||a.mandatory||a.optional)return a;let c={};return Object.keys(a).forEach(l=>{if(l==="require"||l==="advanced"||l==="mediaSource")return;let h=typeof a[l]=="object"?a[l]:{ideal:a[l]};h.exact!==void 0&&typeof h.exact=="number"&&(h.min=h.max=h.exact);let u=function(f,d){return f?f+d.charAt(0).toUpperCase()+d.slice(1):d==="deviceId"?"sourceId":d};if(h.ideal!==void 0){c.optional=c.optional||[];let f={};typeof h.ideal=="number"?(f[u("min",l)]=h.ideal,c.optional.push(f),f={},f[u("max",l)]=h.ideal,c.optional.push(f)):(f[u("",l)]=h.ideal,c.optional.push(f))}h.exact!==void 0&&typeof h.exact!="number"?(c.mandatory=c.mandatory||{},c.mandatory[u("",l)]=h.exact):["min","max"].forEach(f=>{h[f]!==void 0&&(c.mandatory=c.mandatory||{},c.mandatory[u(f,l)]=h[f])})}),a.advanced&&(c.optional=(c.optional||[]).concat(a.advanced)),c},s=function(a,c){if(t.version>=61)return c(a);if(a=JSON.parse(JSON.stringify(a)),a&&typeof a.audio=="object"){let l=function(h,u,f){u in h&&!(f in h)&&(h[f]=h[u],delete h[u])};a=JSON.parse(JSON.stringify(a)),l(a.audio,"autoGainControl","googAutoGainControl"),l(a.audio,"noiseSuppression","googNoiseSuppression"),a.audio=n(a.audio)}if(a&&typeof a.video=="object"){let l=a.video.facingMode;l=l&&(typeof l=="object"?l:{ideal:l});let h=t.version<66;if(l&&(l.exact==="user"||l.exact==="environment"||l.ideal==="user"||l.ideal==="environment")&&!(e.mediaDevices.getSupportedConstraints&&e.mediaDevices.getSupportedConstraints().facingMode&&!h)){delete a.video.facingMode;let u;if(l.exact==="environment"||l.ideal==="environment"?u=["back","rear"]:(l.exact==="user"||l.ideal==="user")&&(u=["front"]),u)return e.mediaDevices.enumerateDevices().then(f=>{f=f.filter(p=>p.kind==="videoinput");let d=f.find(p=>u.some(y=>p.label.toLowerCase().includes(y)));return!d&&f.length&&u.includes("back")&&(d=f[f.length-1]),d&&(a.video.deviceId=l.exact?{exact:d.deviceId}:{ideal:d.deviceId}),a.video=n(a.video),Ay("chrome: "+JSON.stringify(a)),c(a)})}a.video=n(a.video)}return Ay("chrome: "+JSON.stringify(a)),c(a)},r=function(a){return t.version>=64?a:{name:{PermissionDeniedError:"NotAllowedError",PermissionDismissedError:"NotAllowedError",InvalidStateError:"NotAllowedError",DevicesNotFoundError:"NotFoundError",ConstraintNotSatisfiedError:"OverconstrainedError",TrackStartError:"NotReadableError",MediaDeviceFailedDueToShutdown:"NotAllowedError",MediaDeviceKillSwitchOn:"NotAllowedError",TabCaptureError:"AbortError",ScreenCaptureError:"AbortError",DeviceCaptureError:"AbortError"}[a.name]||a.name,message:a.message,constraint:a.constraint||a.constraintName,toString(){return this.name+(this.message&&": ")+this.message}}},o=function(a,c,l){s(a,h=>{e.webkitGetUserMedia(h,c,u=>{l&&l(r(u))})})};if(e.getUserMedia=o.bind(e),e.mediaDevices.getUserMedia){let a=e.mediaDevices.getUserMedia.bind(e.mediaDevices);e.mediaDevices.getUserMedia=function(c){return s(c,l=>a(l).then(h=>{if(l.audio&&!h.getAudioTracks().length||l.video&&!h.getVideoTracks().length)throw h.getTracks().forEach(u=>{u.stop()}),new DOMException("","NotFoundError");return h},h=>Promise.reject(r(h))))}}}function Op(i){i.MediaStream=i.MediaStream||i.webkitMediaStream}function Bp(i,t){if(!(t.version>102))if(typeof i=="object"&&i.RTCPeerConnection&&!("ontrack"in i.RTCPeerConnection.prototype)){Object.defineProperty(i.RTCPeerConnection.prototype,"ontrack",{get(){return this._ontrack},set(n){this._ontrack&&this.removeEventListener("track",this._ontrack),this.addEventListener("track",this._ontrack=n)},enumerable:!0,configurable:!0});let e=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){return this._ontrackpoly||(this._ontrackpoly=s=>{s.stream.addEventListener("addtrack",r=>{let o;i.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.track.id):o={track:r.track};let a=new Event("track");a.track=r.track,a.receiver=o,a.transceiver={receiver:o},a.streams=[s.stream],this.dispatchEvent(a)}),s.stream.getTracks().forEach(r=>{let o;i.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.id):o={track:r};let a=new Event("track");a.track=r,a.receiver=o,a.transceiver={receiver:o},a.streams=[s.stream],this.dispatchEvent(a)})},this.addEventListener("addstream",this._ontrackpoly)),e.apply(this,arguments)}}else ss(i,"track",e=>(e.transceiver||Object.defineProperty(e,"transceiver",{value:{receiver:e.receiver}}),e))}function kp(i){if(typeof i=="object"&&i.RTCPeerConnection&&!("getSenders"in i.RTCPeerConnection.prototype)&&"createDTMFSender"in i.RTCPeerConnection.prototype){let t=function(s,r){return{track:r,get dtmf(){return this._dtmf===void 0&&(r.kind==="audio"?this._dtmf=s.createDTMFSender(r):this._dtmf=null),this._dtmf},_pc:s}};if(!i.RTCPeerConnection.prototype.getSenders){i.RTCPeerConnection.prototype.getSenders=function(){return this._senders=this._senders||[],this._senders.slice()};let s=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(a,c){let l=s.apply(this,arguments);return l||(l=t(this,a),this._senders.push(l)),l};let r=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(a){r.apply(this,arguments);let c=this._senders.indexOf(a);c!==-1&&this._senders.splice(c,1)}}let e=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(r){this._senders=this._senders||[],e.apply(this,[r]),r.getTracks().forEach(o=>{this._senders.push(t(this,o))})};let n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(r){this._senders=this._senders||[],n.apply(this,[r]),r.getTracks().forEach(o=>{let a=this._senders.find(c=>c.track===o);a&&this._senders.splice(this._senders.indexOf(a),1)})}}else if(typeof i=="object"&&i.RTCPeerConnection&&"getSenders"in i.RTCPeerConnection.prototype&&"createDTMFSender"in i.RTCPeerConnection.prototype&&i.RTCRtpSender&&!("dtmf"in i.RTCRtpSender.prototype)){let t=i.RTCPeerConnection.prototype.getSenders;i.RTCPeerConnection.prototype.getSenders=function(){let n=t.apply(this,[]);return n.forEach(s=>s._pc=this),n},Object.defineProperty(i.RTCRtpSender.prototype,"dtmf",{get(){return this._dtmf===void 0&&(this.track.kind==="audio"?this._dtmf=this._pc.createDTMFSender(this.track):this._dtmf=null),this._dtmf}})}}function zp(i,t){if(t.version>=67||!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender&&i.RTCRtpReceiver))return;if(!("getStats"in i.RTCRtpSender.prototype)){let n=i.RTCPeerConnection.prototype.getSenders;n&&(i.RTCPeerConnection.prototype.getSenders=function(){let o=n.apply(this,[]);return o.forEach(a=>a._pc=this),o});let s=i.RTCPeerConnection.prototype.addTrack;s&&(i.RTCPeerConnection.prototype.addTrack=function(){let o=s.apply(this,arguments);return o._pc=this,o}),i.RTCRtpSender.prototype.getStats=function(){let o=this;return this._pc.getStats().then(a=>Fp(a,o.track,!0))}}if(!("getStats"in i.RTCRtpReceiver.prototype)){let n=i.RTCPeerConnection.prototype.getReceivers;n&&(i.RTCPeerConnection.prototype.getReceivers=function(){let r=n.apply(this,[]);return r.forEach(o=>o._pc=this),r}),ss(i,"track",s=>(s.receiver._pc=s.srcElement,s)),i.RTCRtpReceiver.prototype.getStats=function(){let r=this;return this._pc.getStats().then(o=>Fp(o,r.track,!1))}}if(!("getStats"in i.RTCRtpSender.prototype&&"getStats"in i.RTCRtpReceiver.prototype))return;let e=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){if(arguments.length>0&&arguments[0]instanceof i.MediaStreamTrack){let s=arguments[0],r,o,a;return this.getSenders().forEach(c=>{c.track===s&&(r?a=!0:r=c)}),this.getReceivers().forEach(c=>(c.track===s&&(o?a=!0:o=c),c.track===s)),a||r&&o?Promise.reject(new DOMException("There are more than one sender or receiver for the track.","InvalidAccessError")):r?r.getStats():o?o.getStats():Promise.reject(new DOMException("There is no sender or receiver for the track.","InvalidAccessError"))}return e.apply(this,arguments)}}function Cy(i){i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},Object.keys(this._shimmedLocalStreams).map(o=>this._shimmedLocalStreams[o][0])};let t=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(o,a){if(!a)return t.apply(this,arguments);this._shimmedLocalStreams=this._shimmedLocalStreams||{};let c=t.apply(this,arguments);return this._shimmedLocalStreams[a.id]?this._shimmedLocalStreams[a.id].indexOf(c)===-1&&this._shimmedLocalStreams[a.id].push(c):this._shimmedLocalStreams[a.id]=[a,c],c};let e=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(o){this._shimmedLocalStreams=this._shimmedLocalStreams||{},o.getTracks().forEach(l=>{if(this.getSenders().find(u=>u.track===l))throw new DOMException("Track already exists.","InvalidAccessError")});let a=this.getSenders();e.apply(this,arguments);let c=this.getSenders().filter(l=>a.indexOf(l)===-1);this._shimmedLocalStreams[o.id]=[o].concat(c)};let n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},delete this._shimmedLocalStreams[o.id],n.apply(this,arguments)};let s=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},o&&Object.keys(this._shimmedLocalStreams).forEach(a=>{let c=this._shimmedLocalStreams[a].indexOf(o);c!==-1&&this._shimmedLocalStreams[a].splice(c,1),this._shimmedLocalStreams[a].length===1&&delete this._shimmedLocalStreams[a]}),s.apply(this,arguments)}}function Vp(i,t){if(!i.RTCPeerConnection)return;if(i.RTCPeerConnection.prototype.addTrack&&t.version>=65)return Cy(i);let e=i.RTCPeerConnection.prototype.getLocalStreams;i.RTCPeerConnection.prototype.getLocalStreams=function(){let h=e.apply(this);return this._reverseStreams=this._reverseStreams||{},h.map(u=>this._reverseStreams[u.id])};let n=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(h){if(this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},h.getTracks().forEach(u=>{if(this.getSenders().find(d=>d.track===u))throw new DOMException("Track already exists.","InvalidAccessError")}),!this._reverseStreams[h.id]){let u=new i.MediaStream(h.getTracks());this._streams[h.id]=u,this._reverseStreams[u.id]=h,h=u}n.apply(this,[h])};let s=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(h){this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},s.apply(this,[this._streams[h.id]||h]),delete this._reverseStreams[this._streams[h.id]?this._streams[h.id].id:h.id],delete this._streams[h.id]},i.RTCPeerConnection.prototype.addTrack=function(h,u){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");let f=[].slice.call(arguments,1);if(f.length!==1||!f[0].getTracks().find(y=>y===h))throw new DOMException("The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.","NotSupportedError");if(this.getSenders().find(y=>y.track===h))throw new DOMException("Track already exists.","InvalidAccessError");this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{};let p=this._streams[u.id];if(p)p.addTrack(h),Promise.resolve().then(()=>{this.dispatchEvent(new Event("negotiationneeded"))});else{let y=new i.MediaStream([h]);this._streams[u.id]=y,this._reverseStreams[y.id]=u,this.addStream(y)}return this.getSenders().find(y=>y.track===h)};function r(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{let d=l._reverseStreams[f],p=l._streams[d.id];u=u.replace(new RegExp(p.id,"g"),d.id)}),new RTCSessionDescription({type:h.type,sdp:u})}function o(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{let d=l._reverseStreams[f],p=l._streams[d.id];u=u.replace(new RegExp(d.id,"g"),p.id)}),new RTCSessionDescription({type:h.type,sdp:u})}["createOffer","createAnswer"].forEach(function(l){let h=i.RTCPeerConnection.prototype[l],u={[l](){let f=arguments;return arguments.length&&typeof arguments[0]=="function"?h.apply(this,[p=>{let y=r(this,p);f[0].apply(null,[y])},p=>{f[1]&&f[1].apply(null,p)},arguments[2]]):h.apply(this,arguments).then(p=>r(this,p))}};i.RTCPeerConnection.prototype[l]=u[l]});let a=i.RTCPeerConnection.prototype.setLocalDescription;i.RTCPeerConnection.prototype.setLocalDescription=function(){return!arguments.length||!arguments[0].type?a.apply(this,arguments):(arguments[0]=o(this,arguments[0]),a.apply(this,arguments))};let c=Object.getOwnPropertyDescriptor(i.RTCPeerConnection.prototype,"localDescription");Object.defineProperty(i.RTCPeerConnection.prototype,"localDescription",{get(){let l=c.get.apply(this);return l.type===""?l:r(this,l)}}),i.RTCPeerConnection.prototype.removeTrack=function(h){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");if(!h._pc)throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.","TypeError");if(!(h._pc===this))throw new DOMException("Sender was not created by this connection.","InvalidAccessError");this._streams=this._streams||{};let f;Object.keys(this._streams).forEach(d=>{this._streams[d].getTracks().find(y=>h.track===y)&&(f=this._streams[d])}),f&&(f.getTracks().length===1?this.removeStream(this._reverseStreams[f.id]):f.removeTrack(h.track),this.dispatchEvent(new Event("negotiationneeded")))}}function Du(i,t){!i.RTCPeerConnection&&i.webkitRTCPeerConnection&&(i.RTCPeerConnection=i.webkitRTCPeerConnection),i.RTCPeerConnection&&t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(e){let n=i.RTCPeerConnection.prototype[e],s={[e](){return arguments[0]=new(e==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[e]=s[e]})}function Hp(i,t){t.version>102||ss(i,"negotiationneeded",e=>{let n=e.target;if(!((t.version<72||n.getConfiguration&&n.getConfiguration().sdpSemantics==="plan-b")&&n.signalingState!=="stable"))return e})}var Ou={};zc(Ou,{shimAddTransceiver:()=>Zp,shimCreateAnswer:()=>jp,shimCreateOffer:()=>Kp,shimGetDisplayMedia:()=>Ry,shimGetParameters:()=>Jp,shimGetStats:()=>Wp,shimGetUserMedia:()=>Uu,shimOnTrack:()=>Gp,shimPeerConnection:()=>Fu,shimRTCDataChannel:()=>$p,shimReceiverGetStats:()=>qp,shimRemoveStream:()=>Yp,shimSenderGetStats:()=>Xp});function Uu(i,t){let e=i&&i.navigator;if(!e.mediaDevices)return;let n=i&&i.MediaStreamTrack;if(e.getUserMedia=function(s,r,o){Vo("navigator.getUserMedia","navigator.mediaDevices.getUserMedia"),e.mediaDevices.getUserMedia(s).then(r,o)},!(t.version>55&&"autoGainControl"in e.mediaDevices.getSupportedConstraints())){let s=function(o,a,c){a in o&&!(c in o)&&(o[c]=o[a],delete o[a])},r=e.mediaDevices.getUserMedia.bind(e.mediaDevices);if(e.mediaDevices.getUserMedia=function(o){return typeof o=="object"&&typeof o.audio=="object"&&(o=JSON.parse(JSON.stringify(o)),s(o.audio,"autoGainControl","mozAutoGainControl"),s(o.audio,"noiseSuppression","mozNoiseSuppression")),r(o)},n&&n.prototype.getSettings){let o=n.prototype.getSettings;n.prototype.getSettings=function(){let a=o.apply(this,arguments);return s(a,"mozAutoGainControl","autoGainControl"),s(a,"mozNoiseSuppression","noiseSuppression"),a}}if(n&&n.prototype.applyConstraints){let o=n.prototype.applyConstraints;n.prototype.applyConstraints=function(a){return this.kind==="audio"&&typeof a=="object"&&(a=JSON.parse(JSON.stringify(a)),s(a,"autoGainControl","mozAutoGainControl"),s(a,"noiseSuppression","mozNoiseSuppression")),o.apply(this,[a])}}}}function Ry(i,t){i.navigator.mediaDevices&&(i.navigator.mediaDevices&&"getDisplayMedia"in i.navigator.mediaDevices||(i.navigator.mediaDevices.getDisplayMedia=function(n){if(!(n&&n.video)){let s=new DOMException("getDisplayMedia without video constraints is undefined");return s.name="NotFoundError",s.code=8,Promise.reject(s)}return n.video===!0?n.video={mediaSource:t}:n.video.mediaSource=t,i.navigator.mediaDevices.getUserMedia(n)}))}function Gp(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function Fu(i,t){typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||(!i.RTCPeerConnection&&i.mozRTCPeerConnection&&(i.RTCPeerConnection=i.mozRTCPeerConnection),t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(e){let n=i.RTCPeerConnection.prototype[e],s={[e](){return arguments[0]=new(e==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[e]=s[e]}))}function Wp(i,t){if(typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||t.version>=151)return;let e={inboundrtp:"inbound-rtp",outboundrtp:"outbound-rtp",candidatepair:"candidate-pair",localcandidate:"local-candidate",remotecandidate:"remote-candidate"},n=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){let[r,o,a]=arguments;return this.signalingState==="closed"?Promise.resolve(new Map):n.apply(this,[r||null]).then(c=>{if(t.version<53&&!o)try{c.forEach(l=>{l.type=e[l.type]||l.type})}catch(l){if(l.name!=="TypeError")throw l;c.forEach((h,u)=>{c.set(u,Object.assign({},h,{type:e[h.type]||h.type}))})}return c}).then(o,a)}}function Xp(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpSender.prototype)return;let t=i.RTCPeerConnection.prototype.getSenders;t&&(i.RTCPeerConnection.prototype.getSenders=function(){let s=t.apply(this,[]);return s.forEach(r=>r._pc=this),s});let e=i.RTCPeerConnection.prototype.addTrack;e&&(i.RTCPeerConnection.prototype.addTrack=function(){let s=e.apply(this,arguments);return s._pc=this,s}),i.RTCRtpSender.prototype.getStats=function(){return this.track?this._pc.getStats(this.track):Promise.resolve(new Map)}}function qp(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpReceiver.prototype)return;let t=i.RTCPeerConnection.prototype.getReceivers;t&&(i.RTCPeerConnection.prototype.getReceivers=function(){let n=t.apply(this,[]);return n.forEach(s=>s._pc=this),n}),ss(i,"track",e=>(e.receiver._pc=e.srcElement,e)),i.RTCRtpReceiver.prototype.getStats=function(){return this._pc.getStats(this.track)}}function Yp(i){!i.RTCPeerConnection||"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(e){Vo("removeStream","removeTrack"),this.getSenders().forEach(n=>{n.track&&e.getTracks().includes(n.track)&&this.removeTrack(n)})})}function $p(i){i.DataChannel&&!i.RTCDataChannel&&(i.RTCDataChannel=i.DataChannel)}function Zp(i,t){if(!(typeof i=="object"&&i.RTCPeerConnection)||t.version>=110)return;let e=i.RTCPeerConnection.prototype.addTransceiver;e&&(i.RTCPeerConnection.prototype.addTransceiver=function(){this.setParametersPromises=[];let s=arguments[1]&&arguments[1].sendEncodings;s===void 0&&(s=[]),s=[...s];let r=s.length>0;r&&s.forEach(a=>{if("rid"in a&&!/^[a-z0-9]{0,16}$/i.test(a.rid))throw new TypeError("Invalid RID value provided.");if("scaleResolutionDownBy"in a&&!(parseFloat(a.scaleResolutionDownBy)>=1))throw new RangeError("scale_resolution_down_by must be >= 1.0");if("maxFramerate"in a&&!(parseFloat(a.maxFramerate)>=0))throw new RangeError("max_framerate must be >= 0.0")});let o=e.apply(this,arguments);if(r){let{sender:a}=o,c=a.getParameters();(!("encodings"in c)||c.encodings.length===1&&Object.keys(c.encodings[0]).length===0)&&(c.encodings=s,a.sendEncodings=s,this.setParametersPromises.push(a.setParameters(c).then(()=>{delete a.sendEncodings}).catch(()=>{delete a.sendEncodings})))}return o})}function Jp(i,t){if(!(typeof i=="object"&&i.RTCRtpSender)||t.version>=110)return;let e=i.RTCRtpSender.prototype.getParameters;e&&(i.RTCRtpSender.prototype.getParameters=function(){let s=e.apply(this,arguments);return"encodings"in s||(s.encodings=[].concat(this.sendEncodings||[{}])),s})}function Kp(i,t){if(!(typeof i=="object"&&i.RTCPeerConnection)||t.version>=110)return;let e=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>e.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):e.apply(this,arguments)}}function jp(i,t){if(!(typeof i=="object"&&i.RTCPeerConnection)||t.version>=110)return;let e=i.RTCPeerConnection.prototype.createAnswer;i.RTCPeerConnection.prototype.createAnswer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>e.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):e.apply(this,arguments)}}var Bu={};zc(Bu,{shimAudioContext:()=>om,shimCallbacksAPI:()=>em,shimConstraints:()=>Py,shimCreateOfferLegacy:()=>rm,shimGetUserMedia:()=>nm,shimLocalStreamsAPI:()=>Qp,shimRTCIceServerUrls:()=>im,shimRemoteStreamsAPI:()=>tm,shimTrackEventTransceiver:()=>sm});function Qp(i){if(!(typeof i!="object"||!i.RTCPeerConnection)){if("getLocalStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._localStreams||(this._localStreams=[]),this._localStreams}),!("addStream"in i.RTCPeerConnection.prototype)){let t=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addStream=function(n){this._localStreams||(this._localStreams=[]),this._localStreams.includes(n)||this._localStreams.push(n),n.getAudioTracks().forEach(s=>t.call(this,s,n)),n.getVideoTracks().forEach(s=>t.call(this,s,n))},i.RTCPeerConnection.prototype.addTrack=function(n,...s){return s&&s.forEach(r=>{this._localStreams?this._localStreams.includes(r)||this._localStreams.push(r):this._localStreams=[r]}),t.apply(this,arguments)}}"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(e){this._localStreams||(this._localStreams=[]);let n=this._localStreams.indexOf(e);if(n===-1)return;this._localStreams.splice(n,1);let s=e.getTracks();this.getSenders().forEach(r=>{s.includes(r.track)&&this.removeTrack(r)})})}}function tm(i){if(!(typeof i!="object"||!i.RTCPeerConnection)&&("getRemoteStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getRemoteStreams=function(){return this._remoteStreams?this._remoteStreams:[]}),!("onaddstream"in i.RTCPeerConnection.prototype))){Object.defineProperty(i.RTCPeerConnection.prototype,"onaddstream",{get(){return this._onaddstream},set(e){this._onaddstream&&(this.removeEventListener("addstream",this._onaddstream),this.removeEventListener("track",this._onaddstreampoly)),this.addEventListener("addstream",this._onaddstream=e),this.addEventListener("track",this._onaddstreampoly=n=>{n.streams.forEach(s=>{if(this._remoteStreams||(this._remoteStreams=[]),this._remoteStreams.includes(s))return;this._remoteStreams.push(s);let r=new Event("addstream");r.stream=s,this.dispatchEvent(r)})})}});let t=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){let n=this;return this._onaddstreampoly||this.addEventListener("track",this._onaddstreampoly=function(s){s.streams.forEach(r=>{if(n._remoteStreams||(n._remoteStreams=[]),n._remoteStreams.indexOf(r)>=0)return;n._remoteStreams.push(r);let o=new Event("addstream");o.stream=r,n.dispatchEvent(o)})}),t.apply(n,arguments)}}}function em(i){if(typeof i!="object"||!i.RTCPeerConnection)return;let t=i.RTCPeerConnection.prototype,e=t.createOffer,n=t.createAnswer,s=t.setLocalDescription,r=t.setRemoteDescription,o=t.addIceCandidate;t.createOffer=function(l,h){let u=arguments.length>=2?arguments[2]:arguments[0],f=e.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f},t.createAnswer=function(l,h){let u=arguments.length>=2?arguments[2]:arguments[0],f=n.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f};let a=function(c,l,h){let u=s.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u};t.setLocalDescription=a,a=function(c,l,h){let u=r.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},t.setRemoteDescription=a,a=function(c,l,h){let u=o.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},t.addIceCandidate=a}function nm(i){let t=i&&i.navigator;if(t.mediaDevices&&t.mediaDevices.getUserMedia){let e=t.mediaDevices,n=e.getUserMedia.bind(e);t.mediaDevices.getUserMedia=s=>n(Py(s))}!t.getUserMedia&&t.mediaDevices&&t.mediaDevices.getUserMedia&&(t.getUserMedia=function(n,s,r){t.mediaDevices.getUserMedia(n).then(s,r)}.bind(t))}function Py(i){return i&&i.video!==void 0?Object.assign({},i,{video:Up(i.video)}):i}function im(i){if(!i.RTCPeerConnection)return;let t=i.RTCPeerConnection;i.RTCPeerConnection=function(n,s){if(n&&n.iceServers){let r=[];for(let o=0;o<n.iceServers.length;o++){let a=n.iceServers[o];a.urls===void 0&&a.url?(Vo("RTCIceServer.url","RTCIceServer.urls"),a=JSON.parse(JSON.stringify(a)),a.urls=a.url,delete a.url,r.push(a)):r.push(n.iceServers[o])}n.iceServers=r}return new t(n,s)},i.RTCPeerConnection.prototype=t.prototype,"generateCertificate"in t&&Object.defineProperty(i.RTCPeerConnection,"generateCertificate",{get(){return t.generateCertificate}})}function sm(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function rm(i){let t=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(n){if(n){typeof n.offerToReceiveAudio<"u"&&(n.offerToReceiveAudio=!!n.offerToReceiveAudio);let s=this.getTransceivers().find(o=>o.receiver.track.kind==="audio");n.offerToReceiveAudio===!1&&s?s.direction==="sendrecv"?s.setDirection?s.setDirection("sendonly"):s.direction="sendonly":s.direction==="recvonly"&&(s.setDirection?s.setDirection("inactive"):s.direction="inactive"):n.offerToReceiveAudio===!0&&!s&&this.addTransceiver("audio",{direction:"recvonly"}),typeof n.offerToReceiveVideo<"u"&&(n.offerToReceiveVideo=!!n.offerToReceiveVideo);let r=this.getTransceivers().find(o=>o.receiver.track.kind==="video");n.offerToReceiveVideo===!1&&r?r.direction==="sendrecv"?r.setDirection?r.setDirection("sendonly"):r.direction="sendonly":r.direction==="recvonly"&&(r.setDirection?r.setDirection("inactive"):r.direction="inactive"):n.offerToReceiveVideo===!0&&!r&&this.addTransceiver("video",{direction:"recvonly"})}return t.apply(this,arguments)}}function om(i){typeof i!="object"||i.AudioContext||(i.AudioContext=i.webkitAudioContext)}var lm={};zc(lm,{removeExtmapAllowMixed:()=>Vu,shimAddIceCandidateNullOrEmpty:()=>Mc,shimConnectionState:()=>zu,shimMaxMessageSize:()=>vc,shimParameterlessSetLocalDescription:()=>bc,shimRTCIceCandidate:()=>xc,shimRTCIceCandidateRelayProtocol:()=>ku,shimSendThrowTypeError:()=>Sc});var Ho=h0(cm());function xc(i){if(!i.RTCIceCandidate||i.RTCIceCandidate&&"foundation"in i.RTCIceCandidate.prototype)return;let t=i.RTCIceCandidate;i.RTCIceCandidate=function(n){if(typeof n=="object"&&n.candidate&&n.candidate.indexOf("a=")===0&&(n=JSON.parse(JSON.stringify(n)),n.candidate=n.candidate.substring(2)),n.candidate&&n.candidate.length){let s=new t(n),r=Ho.default.parseCandidate(n.candidate);for(let o in r)o in s||Object.defineProperty(s,o,{value:r[o]});return s.toJSON=function(){return{candidate:s.candidate,sdpMid:s.sdpMid,sdpMLineIndex:s.sdpMLineIndex,usernameFragment:s.usernameFragment}},s}return new t(n)},i.RTCIceCandidate.prototype=t.prototype,ss(i,"icecandidate",e=>(e.candidate&&Object.defineProperty(e,"candidate",{value:new i.RTCIceCandidate(e.candidate),writable:"false"}),e))}function ku(i){!i.RTCIceCandidate||i.RTCIceCandidate&&"relayProtocol"in i.RTCIceCandidate.prototype||ss(i,"icecandidate",t=>{if(t.candidate){let e=Ho.default.parseCandidate(t.candidate.candidate);e.type==="relay"&&(t.candidate.relayProtocol={0:"tls",1:"tcp",2:"udp"}[e.priority>>24])}return t})}function vc(i,t){if(!i.RTCPeerConnection||t.browser==="chrome"&&t.version>102||t.browser==="firefox"&&t.version>=113)return;"sctp"in i.RTCPeerConnection.prototype||Object.defineProperty(i.RTCPeerConnection.prototype,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp}});let e=function(a){if(!a||!a.sdp)return!1;let c=Ho.default.splitSections(a.sdp);return c.shift(),c.some(l=>{let h=Ho.default.parseMLine(l);return h&&h.kind==="application"&&h.protocol.indexOf("SCTP")!==-1})},n=function(a){let c=a.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);if(c===null||c.length<2)return-1;let l=parseInt(c[1],10);return l!==l?-1:l},s=function(a){let c=65536;return t.browser==="firefox"&&(t.version<57?a===-1?c=16384:c=2147483637:t.version<60?c=t.version===57?65535:65536:c=2147483637),c},r=function(a,c){let l=65536;t.browser==="firefox"&&t.version===57&&(l=65535);let h=Ho.default.matchPrefix(a.sdp,"a=max-message-size:");return h.length>0?l=parseInt(h[0].substring(19),10):t.browser==="firefox"&&c!==-1&&(l=2147483637),l},o=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){if(this._sctp=null,t.browser==="chrome"&&t.version>=76){let{sdpSemantics:c}=this.getConfiguration();c==="plan-b"&&Object.defineProperty(this,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp},enumerable:!0,configurable:!0})}if(e(arguments[0])){let c=n(arguments[0]),l=s(c),h=r(arguments[0],c),u;l===0&&h===0?u=Number.POSITIVE_INFINITY:l===0||h===0?u=Math.max(l,h):u=Math.min(l,h);let f={};Object.defineProperty(f,"maxMessageSize",{get(){return u}}),this._sctp=f}return o.apply(this,arguments)}}function Sc(i,t){if(!(i.RTCPeerConnection&&"createDataChannel"in i.RTCPeerConnection.prototype)||t.browser==="chrome"&&t.version>=149||t.browser==="firefox"&&t.version>60)return;function e(s,r){let o=s.send;s.send=function(){let c=arguments[0],l=c.length||c.size||c.byteLength;if(s.readyState==="open"&&r.sctp&&l>r.sctp.maxMessageSize)throw new TypeError("Message too large (can send a maximum of "+r.sctp.maxMessageSize+" bytes)");return o.apply(s,arguments)}}let n=i.RTCPeerConnection.prototype.createDataChannel;i.RTCPeerConnection.prototype.createDataChannel=function(){let r=n.apply(this,arguments);return e(r,this),r},ss(i,"datachannel",s=>(e(s.channel,s.target),s))}function zu(i){if(!i.RTCPeerConnection||"connectionState"in i.RTCPeerConnection.prototype)return;let t=i.RTCPeerConnection.prototype;Object.defineProperty(t,"connectionState",{get(){return{completed:"connected",checking:"connecting"}[this.iceConnectionState]||this.iceConnectionState},enumerable:!0,configurable:!0}),Object.defineProperty(t,"onconnectionstatechange",{get(){return this._onconnectionstatechange||null},set(e){this._onconnectionstatechange&&(this.removeEventListener("connectionstatechange",this._onconnectionstatechange),delete this._onconnectionstatechange),e&&this.addEventListener("connectionstatechange",this._onconnectionstatechange=e)},enumerable:!0,configurable:!0}),["setLocalDescription","setRemoteDescription"].forEach(e=>{let n=t[e];t[e]=function(){return this._connectionstatechangepoly||(this._connectionstatechangepoly=s=>{let r=s.target;if(r._lastConnectionState!==r.connectionState){r._lastConnectionState=r.connectionState;let o=new Event("connectionstatechange",s);r.dispatchEvent(o)}return s},this.addEventListener("iceconnectionstatechange",this._connectionstatechangepoly)),n.apply(this,arguments)}})}function Vu(i,t){if(!i.RTCPeerConnection||t.browser==="chrome"&&t.version>=71||t.browser==="safari"&&t._safariVersion>=13.1)return;let e=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(s){if(s&&s.sdp&&s.sdp.indexOf(`
a=extmap-allow-mixed`)!==-1){let r=s.sdp.split(`
`).filter(o=>o.trim()!=="a=extmap-allow-mixed").join(`
`);i.RTCSessionDescription&&s instanceof i.RTCSessionDescription?arguments[0]=new i.RTCSessionDescription({type:s.type,sdp:r}):s.sdp=r}return e.apply(this,arguments)}}function Mc(i,t){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;let e=i.RTCPeerConnection.prototype.addIceCandidate;!e||e.length===0||(i.RTCPeerConnection.prototype.addIceCandidate=function(){return arguments[0]?(t.browser==="chrome"&&t.version<78||t.browser==="firefox"&&t.version<68||t.browser==="safari")&&arguments[0]&&arguments[0].candidate===""?Promise.resolve():e.apply(this,arguments):(arguments[1]&&arguments[1].apply(null),Promise.resolve())})}function bc(i,t){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;let e=i.RTCPeerConnection.prototype.setLocalDescription;!e||e.length===0||(i.RTCPeerConnection.prototype.setLocalDescription=function(){let s=arguments[0]||{};if(typeof s!="object"||s.type&&s.sdp)return e.apply(this,arguments);if(s={type:s.type,sdp:s.sdp},!s.type)switch(this.signalingState){case"stable":case"have-local-offer":case"have-remote-pranswer":s.type="offer";break;default:s.type="answer";break}return s.sdp||s.type!=="offer"&&s.type!=="answer"?e.apply(this,[s]):(s.type==="offer"?this.createOffer:this.createAnswer).apply(this).then(o=>e.apply(this,[o]))})}var vE=h0(cm());function Iy({window:i}={},t={shimChrome:!0,shimFirefox:!0,shimSafari:!0}){let e=yc,n=wy(i),s={browserDetails:n,commonShim:lm,extractVersion:zo,disableLog:Ty,disableWarnings:Ey,sdp:vE};switch(n.browser){case"chrome":if(!Nu||!Du||!t.shimChrome)return e("Chrome shim is not included in this adapter release."),s;if(n.version===null)return e("Chrome shim can not determine version, not shimming."),s;e("adapter.js shimming chrome."),s.browserShim=Nu,Mc(i,n),bc(i,n),Lu(i,n),Op(i,n),Du(i,n),Bp(i,n),Vp(i,n),kp(i,n),zp(i,n),Hp(i,n),xc(i,n),ku(i,n),zu(i,n),vc(i,n),Sc(i,n),Vu(i,n);break;case"firefox":if(!Ou||!Fu||!t.shimFirefox)return e("Firefox shim is not included in this adapter release."),s;e("adapter.js shimming firefox."),s.browserShim=Ou,Mc(i,n),bc(i,n),Uu(i,n),Fu(i,n),Wp(i,n),Gp(i,n),Yp(i,n),Xp(i,n),qp(i,n),$p(i,n),Zp(i,n),Jp(i,n),Kp(i,n),jp(i,n),xc(i,n),zu(i,n),vc(i,n),Sc(i,n);break;case"safari":if(!Bu||!t.shimSafari)return e("Safari shim is not included in this adapter release."),s;e("adapter.js shimming safari."),s.browserShim=Bu,Mc(i,n),bc(i,n),im(i,n),rm(i,n),em(i,n),Qp(i,n),tm(i,n),sm(i,n),nm(i,n),om(i,n),xc(i,n),ku(i,n),vc(i,n),Sc(i,n),Vu(i,n);break;default:e("Unsupported browser!");break}return s}var SE=Iy({window:typeof window>"u"?void 0:window}),hm=SE;function Ar(i,t,e,n){Object.defineProperty(i,t,{get:e,set:n,enumerable:!0,configurable:!0})}var Gu=class{constructor(){this.chunkedMTU=16300,this._dataCount=1,this.chunk=t=>{let e=[],n=t.byteLength,s=Math.ceil(n/this.chunkedMTU),r=0,o=0;for(;o<n;){let a=Math.min(n,o+this.chunkedMTU),c=t.slice(o,a),l={__peerData:this._dataCount,n:r,data:c,total:s};e.push(l),o=a,r++}return this._dataCount++,e}}};function ME(i){let t=0;for(let s of i)t+=s.byteLength;let e=new Uint8Array(t),n=0;for(let s of i)e.set(s,n),n+=s.byteLength;return e}var um=hm.default||hm,Tc=new class{isWebRTCSupported(){return typeof RTCPeerConnection<"u"}isBrowserSupported(){let i=this.getBrowser(),t=this.getVersion();return this.supportedBrowsers.includes(i)?i==="chrome"?t>=this.minChromeVersion:i==="firefox"?t>=this.minFirefoxVersion:i==="safari"?!this.isIOS&&t>=this.minSafariVersion:!1:!1}getBrowser(){return um.browserDetails.browser}getVersion(){return um.browserDetails.version||0}isUnifiedPlanSupported(){let i=this.getBrowser(),t=um.browserDetails.version||0;if(i==="chrome"&&t<this.minChromeVersion)return!1;if(i==="firefox"&&t>=this.minFirefoxVersion)return!0;if(!window.RTCRtpTransceiver||!("currentDirection"in RTCRtpTransceiver.prototype))return!1;let e,n=!1;try{e=new RTCPeerConnection,e.addTransceiver("audio"),n=!0}catch{}finally{e&&e.close()}return n}toString(){return`Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`}constructor(){this.isIOS=typeof navigator<"u"?["iPad","iPhone","iPod"].includes(navigator.platform):!1,this.supportedBrowsers=["firefox","chrome","safari"],this.minFirefoxVersion=59,this.minChromeVersion=72,this.minSafariVersion=605}},bE=i=>!i||/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(i),Dy=()=>Math.random().toString(36).slice(2),Ly={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],sdpSemantics:"unified-plan"},fm=class extends Gu{noop(){}blobToArrayBuffer(t,e){let n=new FileReader;return n.onload=function(s){s.target&&e(s.target.result)},n.readAsArrayBuffer(t),n}binaryStringToArrayBuffer(t){let e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n)&255;return e.buffer}isSecure(){return location.protocol==="https:"}constructor(...t){super(...t),this.CLOUD_HOST="0.peerjs.com",this.CLOUD_PORT=443,this.chunkedBrowsers={Chrome:1,chrome:1},this.defaultConfig=Ly,this.browser=Tc.getBrowser(),this.browserVersion=Tc.getVersion(),this.pack=Dp,this.unpack=Lp,this.supports=(function(){let e={browser:Tc.isBrowserSupported(),webRTC:Tc.isWebRTCSupported(),audioVideo:!1,data:!1,binaryBlob:!1,reliable:!1};if(!e.webRTC)return e;let n;try{n=new RTCPeerConnection(Ly),e.audioVideo=!0;let s;try{s=n.createDataChannel("_PEERJSTEST",{ordered:!0}),e.data=!0,e.reliable=!!s.ordered;try{s.binaryType="blob",e.binaryBlob=!Tc.isIOS}catch{}}catch{}finally{s&&s.close()}}catch{}finally{n&&n.close()}return e})(),this.validateId=bE,this.randomToken=Dy}},ni=new fm,TE="PeerJS: ";var dm=class{get logLevel(){return this._logLevel}set logLevel(t){this._logLevel=t}log(...t){this._logLevel>=3&&this._print(3,...t)}warn(...t){this._logLevel>=2&&this._print(2,...t)}error(...t){this._logLevel>=1&&this._print(1,...t)}setLogFunction(t){this._print=t}_print(t,...e){let n=[TE,...e];for(let s in n)n[s]instanceof Error&&(n[s]="("+n[s].name+") "+n[s].message);t>=3?console.log(...n):t>=2?console.warn("WARNING",...n):t>=1&&console.error("ERROR",...n)}constructor(){this._logLevel=0}},Lt=new dm,vm={},EE=Object.prototype.hasOwnProperty,Zn="~";function wc(){}Object.create&&(wc.prototype=Object.create(null),new wc().__proto__||(Zn=!1));function wE(i,t,e){this.fn=i,this.context=t,this.once=e||!1}function Ny(i,t,e,n,s){if(typeof e!="function")throw new TypeError("The listener must be a function");var r=new wE(e,n||i,s),o=Zn?Zn+t:t;return i._events[o]?i._events[o].fn?i._events[o]=[i._events[o],r]:i._events[o].push(r):(i._events[o]=r,i._eventsCount++),i}function Hu(i,t){--i._eventsCount===0?i._events=new wc:delete i._events[t]}function Bn(){this._events=new wc,this._eventsCount=0}Bn.prototype.eventNames=function(){var t=[],e,n;if(this._eventsCount===0)return t;for(n in e=this._events)EE.call(e,n)&&t.push(Zn?n.slice(1):n);return Object.getOwnPropertySymbols?t.concat(Object.getOwnPropertySymbols(e)):t};Bn.prototype.listeners=function(t){var e=Zn?Zn+t:t,n=this._events[e];if(!n)return[];if(n.fn)return[n.fn];for(var s=0,r=n.length,o=new Array(r);s<r;s++)o[s]=n[s].fn;return o};Bn.prototype.listenerCount=function(t){var e=Zn?Zn+t:t,n=this._events[e];return n?n.fn?1:n.length:0};Bn.prototype.emit=function(t,e,n,s,r,o){var a=Zn?Zn+t:t;if(!this._events[a])return!1;var c=this._events[a],l=arguments.length,h,u;if(c.fn){switch(c.once&&this.removeListener(t,c.fn,void 0,!0),l){case 1:return c.fn.call(c.context),!0;case 2:return c.fn.call(c.context,e),!0;case 3:return c.fn.call(c.context,e,n),!0;case 4:return c.fn.call(c.context,e,n,s),!0;case 5:return c.fn.call(c.context,e,n,s,r),!0;case 6:return c.fn.call(c.context,e,n,s,r,o),!0}for(u=1,h=new Array(l-1);u<l;u++)h[u-1]=arguments[u];c.fn.apply(c.context,h)}else{var f=c.length,d;for(u=0;u<f;u++)switch(c[u].once&&this.removeListener(t,c[u].fn,void 0,!0),l){case 1:c[u].fn.call(c[u].context);break;case 2:c[u].fn.call(c[u].context,e);break;case 3:c[u].fn.call(c[u].context,e,n);break;case 4:c[u].fn.call(c[u].context,e,n,s);break;default:if(!h)for(d=1,h=new Array(l-1);d<l;d++)h[d-1]=arguments[d];c[u].fn.apply(c[u].context,h)}}return!0};Bn.prototype.on=function(t,e,n){return Ny(this,t,e,n,!1)};Bn.prototype.once=function(t,e,n){return Ny(this,t,e,n,!0)};Bn.prototype.removeListener=function(t,e,n,s){var r=Zn?Zn+t:t;if(!this._events[r])return this;if(!e)return Hu(this,r),this;var o=this._events[r];if(o.fn)o.fn===e&&(!s||o.once)&&(!n||o.context===n)&&Hu(this,r);else{for(var a=0,c=[],l=o.length;a<l;a++)(o[a].fn!==e||s&&!o[a].once||n&&o[a].context!==n)&&c.push(o[a]);c.length?this._events[r]=c.length===1?c[0]:c:Hu(this,r)}return this};Bn.prototype.removeAllListeners=function(t){var e;return t?(e=Zn?Zn+t:t,this._events[e]&&Hu(this,e)):(this._events=new wc,this._eventsCount=0),this};Bn.prototype.off=Bn.prototype.removeListener;Bn.prototype.addListener=Bn.prototype.on;Bn.prefixed=Zn;Bn.EventEmitter=Bn;vm=Bn;var Cr={};Ar(Cr,"ConnectionType",()=>tr);Ar(Cr,"PeerErrorType",()=>mn);Ar(Cr,"BaseConnectionErrorType",()=>pm);Ar(Cr,"DataConnectionErrorType",()=>Sm);Ar(Cr,"SerializationType",()=>Zu);Ar(Cr,"SocketEventType",()=>Qs);Ar(Cr,"ServerMessageType",()=>On);var tr=(function(i){return i.Data="data",i.Media="media",i})({}),mn=(function(i){return i.BrowserIncompatible="browser-incompatible",i.Disconnected="disconnected",i.InvalidID="invalid-id",i.InvalidKey="invalid-key",i.Network="network",i.PeerUnavailable="peer-unavailable",i.SslUnavailable="ssl-unavailable",i.ServerError="server-error",i.SocketError="socket-error",i.SocketClosed="socket-closed",i.UnavailableID="unavailable-id",i.WebRTC="webrtc",i})({}),pm=(function(i){return i.NegotiationFailed="negotiation-failed",i.ConnectionClosed="connection-closed",i})({}),Sm=(function(i){return i.NotOpenYet="not-open-yet",i.MessageToBig="message-too-big",i})({}),Zu=(function(i){return i.Binary="binary",i.BinaryUTF8="binary-utf8",i.JSON="json",i.None="raw",i})({}),Qs=(function(i){return i.Message="message",i.Disconnected="disconnected",i.Error="error",i.Close="close",i})({}),On=(function(i){return i.Heartbeat="HEARTBEAT",i.Candidate="CANDIDATE",i.Offer="OFFER",i.Answer="ANSWER",i.Open="OPEN",i.Error="ERROR",i.IdTaken="ID-TAKEN",i.InvalidKey="INVALID-KEY",i.Leave="LEAVE",i.Expire="EXPIRE",i})({}),Uy="1.5.5",mm=class extends vm.EventEmitter{constructor(t,e,n,s,r,o=5e3){super(),this.pingInterval=o,this._disconnected=!0,this._messagesQueue=[];let a=t?"wss://":"ws://";this._baseUrl=a+e+":"+n+s+"peerjs?key="+r}start(t,e){this._id=t;let n=`${this._baseUrl}&id=${t}&token=${e}`;this._socket||!this._disconnected||(this._socket=new WebSocket(n+"&version="+Uy),this._disconnected=!1,this._socket.onmessage=s=>{let r;try{r=JSON.parse(s.data),Lt.log("Server message received:",r)}catch{Lt.log("Invalid server message",s.data);return}this.emit(Qs.Message,r)},this._socket.onclose=s=>{this._disconnected||(Lt.log("Socket closed.",s),this._cleanup(),this._disconnected=!0,this.emit(Qs.Disconnected))},this._socket.onopen=()=>{this._disconnected||(this._sendQueuedMessages(),Lt.log("Socket open"),this._scheduleHeartbeat())})}_scheduleHeartbeat(){this._wsPingTimer=setTimeout(()=>{this._sendHeartbeat()},this.pingInterval)}_sendHeartbeat(){if(!this._wsOpen()){Lt.log("Cannot send heartbeat, because socket closed");return}let t=JSON.stringify({type:On.Heartbeat});this._socket.send(t),this._scheduleHeartbeat()}_wsOpen(){return!!this._socket&&this._socket.readyState===1}_sendQueuedMessages(){let t=[...this._messagesQueue];this._messagesQueue=[];for(let e of t)this.send(e)}send(t){if(this._disconnected)return;if(!this._id){this._messagesQueue.push(t);return}if(!t.type){this.emit(Qs.Error,"Invalid message");return}if(!this._wsOpen())return;let e=JSON.stringify(t);this._socket.send(e)}close(){this._disconnected||(this._cleanup(),this._disconnected=!0)}_cleanup(){this._socket&&(this._socket.onopen=this._socket.onmessage=this._socket.onclose=null,this._socket.close(),this._socket=void 0),clearTimeout(this._wsPingTimer)}},Wu=class{constructor(t){this.connection=t}startConnection(t){let e=this._startPeerConnection();if(this.connection.peerConnection=e,this.connection.type===tr.Media&&t._stream&&this._addTracksToConnection(t._stream,e),t.originator){let n=this.connection,s={ordered:!!t.reliable},r=e.createDataChannel(n.label,s);n._initializeDataChannel(r),this._makeOffer()}else this.handleSDP("OFFER",t.sdp)}_startPeerConnection(){Lt.log("Creating RTCPeerConnection.");let t=new RTCPeerConnection(this.connection.provider.options.config);return this._setupListeners(t),t}_setupListeners(t){let e=this.connection.peer,n=this.connection.connectionId,s=this.connection.type,r=this.connection.provider;Lt.log("Listening for ICE candidates."),t.onicecandidate=o=>{!o.candidate||!o.candidate.candidate||(Lt.log(`Received ICE candidates for ${e}:`,o.candidate),r.socket.send({type:On.Candidate,payload:{candidate:o.candidate,type:s,connectionId:n},dst:e}))},t.oniceconnectionstatechange=()=>{switch(t.iceConnectionState){case"failed":Lt.log("iceConnectionState is failed, closing connections to "+e),this.connection.emitError(pm.NegotiationFailed,"Negotiation of connection to "+e+" failed."),this.connection.close();break;case"closed":Lt.log("iceConnectionState is closed, closing connections to "+e),this.connection.emitError(pm.ConnectionClosed,"Connection to "+e+" closed."),this.connection.close();break;case"disconnected":Lt.log("iceConnectionState changed to disconnected on the connection with "+e);break;case"completed":t.onicecandidate=()=>{};break}this.connection.emit("iceStateChanged",t.iceConnectionState)},Lt.log("Listening for data channel"),t.ondatachannel=o=>{Lt.log("Received data channel");let a=o.channel;r.getConnection(e,n)._initializeDataChannel(a)},Lt.log("Listening for remote stream"),t.ontrack=o=>{Lt.log("Received remote stream");let a=o.streams[0],c=r.getConnection(e,n);if(c.type===tr.Media){let l=c;this._addStreamToMediaConnection(a,l)}}}cleanup(){Lt.log("Cleaning up PeerConnection to "+this.connection.peer);let t=this.connection.peerConnection;if(!t)return;this.connection.peerConnection=null,t.onicecandidate=t.oniceconnectionstatechange=t.ondatachannel=t.ontrack=()=>{};let e=t.signalingState!=="closed",n=!1,s=this.connection.dataChannel;s&&(n=!!s.readyState&&s.readyState!=="closed"),(e||n)&&t.close()}async _makeOffer(){let t=this.connection.peerConnection,e=this.connection.provider;try{let n=await t.createOffer(this.connection.options.constraints);Lt.log("Created offer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await t.setLocalDescription(n),Lt.log("Set localDescription:",n,`for:${this.connection.peer}`);let s={sdp:n,type:this.connection.type,connectionId:this.connection.connectionId,metadata:this.connection.metadata};if(this.connection.type===tr.Data){let r=this.connection;s={...s,label:r.label,reliable:r.reliable,serialization:r.serialization}}e.socket.send({type:On.Offer,payload:s,dst:this.connection.peer})}catch(s){s!="OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer"&&(e.emitError(mn.WebRTC,s),Lt.log("Failed to setLocalDescription, ",s))}}catch(n){e.emitError(mn.WebRTC,n),Lt.log("Failed to createOffer, ",n)}}async _makeAnswer(){let t=this.connection.peerConnection,e=this.connection.provider;try{let n=await t.createAnswer();Lt.log("Created answer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await t.setLocalDescription(n),Lt.log("Set localDescription:",n,`for:${this.connection.peer}`),e.socket.send({type:On.Answer,payload:{sdp:n,type:this.connection.type,connectionId:this.connection.connectionId},dst:this.connection.peer})}catch(s){e.emitError(mn.WebRTC,s),Lt.log("Failed to setLocalDescription, ",s)}}catch(n){e.emitError(mn.WebRTC,n),Lt.log("Failed to create answer, ",n)}}async handleSDP(t,e){e=new RTCSessionDescription(e);let n=this.connection.peerConnection,s=this.connection.provider;Lt.log("Setting remote description",e);let r=this;try{await n.setRemoteDescription(e),Lt.log(`Set remoteDescription:${t} for:${this.connection.peer}`),t==="OFFER"&&await r._makeAnswer()}catch(o){s.emitError(mn.WebRTC,o),Lt.log("Failed to setRemoteDescription, ",o)}}async handleCandidate(t){Lt.log("handleCandidate:",t);try{await this.connection.peerConnection.addIceCandidate(t),Lt.log(`Added ICE candidate for:${this.connection.peer}`)}catch(e){this.connection.provider.emitError(mn.WebRTC,e),Lt.log("Failed to handleCandidate, ",e)}}_addTracksToConnection(t,e){if(Lt.log(`add tracks from stream ${t.id} to peer connection`),!e.addTrack)return Lt.error("Your browser does't support RTCPeerConnection#addTrack. Ignored.");t.getTracks().forEach(n=>{e.addTrack(n,t)})}_addStreamToMediaConnection(t,e){Lt.log(`add stream ${t.id} to media connection ${e.connectionId}`),e.addStream(t)}},Xu=class extends vm.EventEmitter{emitError(t,e){Lt.error("Error:",e),this.emit("error",new gm(`${t}`,e))}},gm=class extends Error{constructor(t,e){typeof e=="string"?super(e):(super(),Object.assign(this,e)),this.type=t}},qu=class extends Xu{get open(){return this._open}constructor(t,e,n){super(),this.peer=t,this.provider=e,this.options=n,this._open=!1,this.metadata=n.metadata}},Yu=class i extends qu{static#t=this.ID_PREFIX="mc_";get type(){return tr.Media}get localStream(){return this._localStream}get remoteStream(){return this._remoteStream}constructor(t,e,n){super(t,e,n),this._localStream=this.options._stream,this.connectionId=this.options.connectionId||i.ID_PREFIX+ni.randomToken(),this._negotiator=new Wu(this),this._localStream&&this._negotiator.startConnection({_stream:this._localStream,originator:!0})}_initializeDataChannel(t){this.dataChannel=t,this.dataChannel.onopen=()=>{Lt.log(`DC#${this.connectionId} dc connection success`),this.emit("willCloseOnRemote")},this.dataChannel.onclose=()=>{Lt.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}addStream(t){Lt.log("Receiving stream",t),this._remoteStream=t,super.emit("stream",t)}handleMessage(t){let e=t.type,n=t.payload;switch(t.type){case On.Answer:this._negotiator.handleSDP(e,n.sdp),this._open=!0;break;case On.Candidate:this._negotiator.handleCandidate(n.candidate);break;default:Lt.warn(`Unrecognized message type:${e} from peer:${this.peer}`);break}}answer(t,e={}){if(this._localStream){Lt.warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");return}this._localStream=t,e&&e.sdpTransform&&(this.options.sdpTransform=e.sdpTransform),this._negotiator.startConnection({...this.options._payload,_stream:t});let n=this.provider._getMessages(this.connectionId);for(let s of n)this.handleMessage(s);this._open=!0}close(){this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this._localStream=null,this._remoteStream=null,this.provider&&(this.provider._removeConnection(this),this.provider=null),this.options&&this.options._stream&&(this.options._stream=null),this.open&&(this._open=!1,super.emit("close"))}},_m=class{constructor(t){this._options=t}_buildRequest(t){let e=this._options.secure?"https":"http",{host:n,port:s,path:r,key:o}=this._options,a=new URL(`${e}://${n}:${s}${r}${o}/${t}`);return a.searchParams.set("ts",`${Date.now()}${Math.random()}`),a.searchParams.set("version",Uy),fetch(a.href,{referrerPolicy:this._options.referrerPolicy})}async retrieveId(){try{let t=await this._buildRequest("id");if(t.status!==200)throw new Error(`Error. Status:${t.status}`);return t.text()}catch(t){Lt.error("Error retrieving ID",t);let e="";throw this._options.path==="/"&&this._options.host!==ni.CLOUD_HOST&&(e=" If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer."),new Error("Could not get an ID from the server."+e)}}async listAllPeers(){try{let t=await this._buildRequest("peers");if(t.status!==200){if(t.status===401){let e="";throw this._options.host===ni.CLOUD_HOST?e="It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.":e="You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.",new Error("It doesn't look like you have permission to list peers IDs. "+e)}throw new Error(`Error. Status:${t.status}`)}return t.json()}catch(t){throw Lt.error("Error retrieving list peers",t),new Error("Could not get list peers from the server."+t)}}},$u=class i extends qu{static#t=this.ID_PREFIX="dc_";static#e=this.MAX_BUFFERED_AMOUNT=8388608;get type(){return tr.Data}constructor(t,e,n){super(t,e,n),this.connectionId=this.options.connectionId||i.ID_PREFIX+Dy(),this.label=this.options.label||this.connectionId,this.reliable=!!this.options.reliable,this._negotiator=new Wu(this),this._negotiator.startConnection(this.options._payload||{originator:!0,reliable:this.reliable})}_initializeDataChannel(t){this.dataChannel=t,this.dataChannel.onopen=()=>{Lt.log(`DC#${this.connectionId} dc connection success`),this._open=!0,this.emit("open")},this.dataChannel.onmessage=e=>{Lt.log(`DC#${this.connectionId} dc onmessage:`,e.data)},this.dataChannel.onclose=()=>{Lt.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}close(t){if(t?.flush){this.send({__peerData:{type:"close"}});return}this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this.provider&&(this.provider._removeConnection(this),this.provider=null),this.dataChannel&&(this.dataChannel.onopen=null,this.dataChannel.onmessage=null,this.dataChannel.onclose=null,this.dataChannel=null),this.open&&(this._open=!1,super.emit("close"))}send(t,e=!1){if(!this.open){this.emitError(Sm.NotOpenYet,"Connection is not open. You should listen for the `open` event before sending messages.");return}return this._send(t,e)}async handleMessage(t){let e=t.payload;switch(t.type){case On.Answer:await this._negotiator.handleSDP(t.type,e.sdp);break;case On.Candidate:await this._negotiator.handleCandidate(e.candidate);break;default:Lt.warn("Unrecognized message type:",t.type,"from peer:",this.peer);break}}},Ac=class extends $u{get bufferSize(){return this._bufferSize}_initializeDataChannel(t){super._initializeDataChannel(t),this.dataChannel.binaryType="arraybuffer",this.dataChannel.addEventListener("message",e=>this._handleDataMessage(e))}_bufferedSend(t){(this._buffering||!this._trySend(t))&&(this._buffer.push(t),this._bufferSize=this._buffer.length)}_trySend(t){if(!this.open)return!1;if(this.dataChannel.bufferedAmount>$u.MAX_BUFFERED_AMOUNT)return this._buffering=!0,setTimeout(()=>{this._buffering=!1,this._tryBuffer()},50),!1;try{this.dataChannel.send(t)}catch(e){return Lt.error(`DC#:${this.connectionId} Error when sending:`,e),this._buffering=!0,this.close(),!1}return!0}_tryBuffer(){if(!this.open||this._buffer.length===0)return;let t=this._buffer[0];this._trySend(t)&&(this._buffer.shift(),this._bufferSize=this._buffer.length,this._tryBuffer())}close(t){if(t?.flush){this.send({__peerData:{type:"close"}});return}this._buffer=[],this._bufferSize=0,super.close()}constructor(...t){super(...t),this._buffer=[],this._bufferSize=0,this._buffering=!1}},Ec=class extends Ac{close(t){super.close(t),this._chunkedData={}}constructor(t,e,n){super(t,e,n),this.chunker=new Gu,this.serialization=Zu.Binary,this._chunkedData={}}_handleDataMessage({data:t}){let e=Lp(t),n=e.__peerData;if(n){if(n.type==="close"){this.close();return}this._handleChunk(e);return}this.emit("data",e)}_handleChunk(t){let e=t.__peerData,n=this._chunkedData[e]||{data:[],count:0,total:t.total};if(n.data[t.n]=new Uint8Array(t.data),n.count++,this._chunkedData[e]=n,n.total===n.count){delete this._chunkedData[e];let s=ME(n.data);this._handleDataMessage({data:s})}}_send(t,e){let n=Dp(t);if(n instanceof Promise)return this._send_blob(n);if(!e&&n.byteLength>this.chunker.chunkedMTU){this._sendChunks(n);return}this._bufferedSend(n)}async _send_blob(t){let e=await t;if(e.byteLength>this.chunker.chunkedMTU){this._sendChunks(e);return}this._bufferedSend(e)}_sendChunks(t){let e=this.chunker.chunk(t);Lt.log(`DC#${this.connectionId} Try to send ${e.length} chunks...`);for(let n of e)this.send(n,!0)}},ym=class extends Ac{_handleDataMessage({data:t}){super.emit("data",t)}_send(t,e){this._bufferedSend(t)}constructor(...t){super(...t),this.serialization=Zu.None}},xm=class extends Ac{_handleDataMessage({data:t}){let e=this.parse(this.decoder.decode(t)),n=e.__peerData;if(n&&n.type==="close"){this.close();return}this.emit("data",e)}_send(t,e){let n=this.encoder.encode(this.stringify(t));if(n.byteLength>=ni.chunkedMTU){this.emitError(Sm.MessageToBig,"Message too big for JSON channel");return}this._bufferedSend(n)}constructor(...t){super(...t),this.serialization=Zu.JSON,this.encoder=new TextEncoder,this.decoder=new TextDecoder,this.stringify=JSON.stringify,this.parse=JSON.parse}};var Cc=class i extends Xu{static#t=this.DEFAULT_KEY="peerjs";get id(){return this._id}get options(){return this._options}get open(){return this._open}get socket(){return this._socket}get connections(){let t=Object.create(null);for(let[e,n]of this._connections)t[e]=n;return t}get destroyed(){return this._destroyed}get disconnected(){return this._disconnected}constructor(t,e){super(),this._serializers={raw:ym,json:xm,binary:Ec,"binary-utf8":Ec,default:Ec},this._id=null,this._lastServerId=null,this._destroyed=!1,this._disconnected=!1,this._open=!1,this._connections=new Map,this._lostMessages=new Map;let n;if(t&&t.constructor==Object?e=t:t&&(n=t.toString()),e={debug:0,host:ni.CLOUD_HOST,port:ni.CLOUD_PORT,path:"/",key:i.DEFAULT_KEY,token:ni.randomToken(),config:ni.defaultConfig,referrerPolicy:"strict-origin-when-cross-origin",serializers:{},...e},this._options=e,this._serializers={...this._serializers,...this.options.serializers},this._options.host==="/"&&(this._options.host=window.location.hostname),this._options.path&&(this._options.path[0]!=="/"&&(this._options.path="/"+this._options.path),this._options.path[this._options.path.length-1]!=="/"&&(this._options.path+="/")),this._options.secure===void 0&&this._options.host!==ni.CLOUD_HOST?this._options.secure=ni.isSecure():this._options.host==ni.CLOUD_HOST&&(this._options.secure=!0),this._options.logFunction&&Lt.setLogFunction(this._options.logFunction),Lt.logLevel=this._options.debug||0,this._api=new _m(e),this._socket=this._createServerConnection(),!ni.supports.audioVideo&&!ni.supports.data){this._delayedAbort(mn.BrowserIncompatible,"The current browser does not support WebRTC");return}if(n&&!ni.validateId(n)){this._delayedAbort(mn.InvalidID,`ID "${n}" is invalid`);return}n?this._initialize(n):this._api.retrieveId().then(s=>this._initialize(s)).catch(s=>this._abort(mn.ServerError,s))}_createServerConnection(){let t=new mm(this._options.secure,this._options.host,this._options.port,this._options.path,this._options.key,this._options.pingInterval);return t.on(Qs.Message,e=>{this._handleMessage(e)}),t.on(Qs.Error,e=>{this._abort(mn.SocketError,e)}),t.on(Qs.Disconnected,()=>{this.disconnected||(this.emitError(mn.Network,"Lost connection to server."),this.disconnect())}),t.on(Qs.Close,()=>{this.disconnected||this._abort(mn.SocketClosed,"Underlying socket is already closed.")}),t}_initialize(t){this._id=t,this.socket.start(t,this._options.token)}_handleMessage(t){let e=t.type,n=t.payload,s=t.src;switch(e){case On.Open:this._lastServerId=this.id,this._open=!0,this.emit("open",this.id);break;case On.Error:this._abort(mn.ServerError,n.msg);break;case On.IdTaken:this._abort(mn.UnavailableID,`ID "${this.id}" is taken`);break;case On.InvalidKey:this._abort(mn.InvalidKey,`API KEY "${this._options.key}" is invalid`);break;case On.Leave:Lt.log(`Received leave message from ${s}`),this._cleanupPeer(s),this._connections.delete(s);break;case On.Expire:this.emitError(mn.PeerUnavailable,`Could not connect to peer ${s}`);break;case On.Offer:{let r=n.connectionId,o=this.getConnection(s,r);if(o&&(o.close(),Lt.warn(`Offer received for existing Connection ID:${r}`)),n.type===tr.Media){let c=new Yu(s,this,{connectionId:r,_payload:n,metadata:n.metadata});o=c,this._addConnection(s,o),this.emit("call",c)}else if(n.type===tr.Data){let c=new this._serializers[n.serialization](s,this,{connectionId:r,_payload:n,metadata:n.metadata,label:n.label,serialization:n.serialization,reliable:n.reliable});o=c,this._addConnection(s,o),this.emit("connection",c)}else{Lt.warn(`Received malformed connection type:${n.type}`);return}let a=this._getMessages(r);for(let c of a)o.handleMessage(c);break}default:{if(!n){Lt.warn(`You received a malformed message from ${s} of type ${e}`);return}let r=n.connectionId,o=this.getConnection(s,r);o&&o.peerConnection?o.handleMessage(t):r?this._storeMessage(r,t):Lt.warn("You received an unrecognized message:",t);break}}}_storeMessage(t,e){this._lostMessages.has(t)||this._lostMessages.set(t,[]),this._lostMessages.get(t).push(e)}_getMessages(t){let e=this._lostMessages.get(t);return e?(this._lostMessages.delete(t),e):[]}connect(t,e={}){if(e={serialization:"default",...e},this.disconnected){Lt.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available."),this.emitError(mn.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}let n=new this._serializers[e.serialization](t,this,e);return this._addConnection(t,n),n}call(t,e,n={}){if(this.disconnected){Lt.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect."),this.emitError(mn.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}if(!e){Lt.error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");return}let s=new Yu(t,this,{...n,_stream:e});return this._addConnection(t,s),s}_addConnection(t,e){Lt.log(`add connection ${e.type}:${e.connectionId} to peerId:${t}`),this._connections.has(t)||this._connections.set(t,[]),this._connections.get(t).push(e)}_removeConnection(t){let e=this._connections.get(t.peer);if(e){let n=e.indexOf(t);n!==-1&&e.splice(n,1)}this._lostMessages.delete(t.connectionId)}getConnection(t,e){let n=this._connections.get(t);if(!n)return null;for(let s of n)if(s.connectionId===e)return s;return null}_delayedAbort(t,e){setTimeout(()=>{this._abort(t,e)},0)}_abort(t,e){Lt.error("Aborting!"),this.emitError(t,e),this._lastServerId?this.disconnect():this.destroy()}destroy(){this.destroyed||(Lt.log(`Destroy peer with ID:${this.id}`),this.disconnect(),this._cleanup(),this._destroyed=!0,this.emit("close"))}_cleanup(){for(let t of this._connections.keys())this._cleanupPeer(t),this._connections.delete(t);this.socket.removeAllListeners()}_cleanupPeer(t){let e=this._connections.get(t);if(e)for(let n of e)n.close()}disconnect(){if(this.disconnected)return;let t=this.id;Lt.log(`Disconnect peer with ID:${t}`),this._disconnected=!0,this._open=!1,this.socket.close(),this._lastServerId=t,this._id=null,this.emit("disconnected",t)}reconnect(){if(this.disconnected&&!this.destroyed)Lt.log(`Attempting reconnection to server with ID ${this._lastServerId}`),this._disconnected=!1,this._initialize(this._lastServerId);else{if(this.destroyed)throw new Error("This peer cannot reconnect to the server. It has already been destroyed.");if(!this.disconnected&&!this.open)Lt.error("In a hurry? We're still trying to make the initial connection!");else throw new Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`)}}listAllPeers(t=e=>{}){this._api.listAllPeers().then(e=>t(e)).catch(e=>this._abort(mn.ServerError,e))}};var Rr=8,Cs=36,Fy=2,AE="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",bm=4,CE=40,Oy=20,Tm=240,By={iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun.cloudflare.com:3478"]}]},ke=()=>performance.now()/1e3,Ju=i=>new Promise(t=>setTimeout(t,i*1e3)),Mm=i=>[...crypto.getRandomValues(new Uint8Array(i))].map(t=>AE[t&31]).join(""),As=(i,t)=>`onewaytrip-${i}-${t}`,Lr=i=>String(i||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6),Em=i=>(typeof i=="string"?i:"").normalize("NFC").replace(/[^\p{L}\p{N} ._'!?-]/gu,""),Ir=i=>Em(i).replace(/\s+/g," ").trim().slice(0,12)||"Pilot",rs=(i,t,e,n=t)=>Number.isFinite(i)?Math.max(t,Math.min(e,i)):n,Rc=i=>Mo.some(t=>t.id===i)?i:"standard",Ku=i=>Pe.some(t=>t.id===i)?i:Pe[0].id,Pc=i=>typeof i=="string"&&/^[A-Z0-9]{12}$/.test(i);function RE(i){if(!i||typeof i!="object"||!Array.isArray(i.members)||!Array.isArray(i.fins)||!["lobby","load","race","done"].includes(i.phase)||!Pc(i.host))return null;let t=new Set,e=i.members.slice(0,Rr).filter(s=>s&&Pc(s.pid)&&Number.isInteger(s.slot)&&s.slot>=0&&s.slot<Rr&&!t.has(s.slot)&&t.add(s.slot)).map(s=>({pid:s.pid,slot:s.slot,n:rs(s.n,0,1e6),name:Ir(s.name),skin:Rc(s.skin),racing:!!s.racing,ready:!!s.ready,ran:!!s.ran,away:!!s.away,wins:rs(s.wins,0,999)})),n=i.fins.slice(0,Rr*2).filter(s=>s&&Pc(s.pid)).map(s=>({pid:s.pid,slot:rs(s.slot,0,Rr-1)|0,name:Ir(s.name),t:rs(s.t,0,999),style:rs(s.style,0,99999)}));return{code:Lr(i.code),epoch:rs(i.epoch,0,bm-1)|0,host:i.host,phase:i.phase,level:Ku(i.level),race:rs(i.race,0,1e6)|0,t0:rs(i.t0,-1e9,1e9,0),over:rs(i.over,0,1e9,0),members:e,fins:n}}var ju=class{constructor(t,e){this.conn=t,this.net=e,this.last=ke(),this.dead=!1,this.count=this.since=this.tail=0;try{let n=this.f=t.peerConnection.createDataChannel("fast",{negotiated:!0,id:100,ordered:!1,maxRetransmits:0});n.binaryType="arraybuffer",n.onmessage=s=>{s.data instanceof ArrayBuffer&&this.ok(s.data.byteLength,400)&&this.onfast?.(s.data)}}catch{this.f=null}t.on("data",n=>{if(typeof n!="string"||!this.ok(n.length,12e3))return;let s;try{s=JSON.parse(n)}catch{return}s&&typeof s=="object"&&this.onmsg?.(s)}),t.on("close",()=>this.close()),t.on("error",()=>this.close()),t.peerConnection.addEventListener("connectionstatechange",()=>{["failed","closed"].includes(t.peerConnection?.connectionState)&&this.close()})}ok(t,e){if(this.dead)return!1;let n=ke();return this.last=n,n-this.since>1&&(this.since=n,this.count=0),t<=e&&++this.count<300}send(t){if(this.dead)return;let e=JSON.stringify(t),n=this.net,s=()=>{try{this.conn.open&&this.conn.send(e)}catch{}};if(!n.lag)return s();this.tail=Math.max(this.tail+.002,ke()+n.lag*(1+Math.random()*.3)+(Math.random()<n.loss?n.lag*2:0)),setTimeout(s,(this.tail-ke())*1e3)}fast(t){if(this.dead)return;let e=this.net,n=()=>{try{this.f?.readyState==="open"&&this.f.bufferedAmount<2e4&&this.f.send(t)}catch{}};e.lag?Math.random()>=e.loss&&setTimeout(n,e.lag*(1+Math.random()*.3)*1e3):n()}close(){if(!this.dead){this.dead=!0;try{this.f?.close(),this.conn.close()}catch{}this.onclose?.()}}},Pr={get:i=>{try{return sessionStorage.getItem("owt."+i)||""}catch{return""}},set:(i,t)=>{try{sessionStorage.setItem("owt."+i,t)}catch{}}},Qu=class{constructor(t){this.on=t,this.pid=Pc(Pr.get("pid"))?Pr.get("pid"):Mm(12),Pr.set("pid",this.pid),this.R=null,this.lag=this.loss=0,this.job=0,this.reset(),setInterval(()=>this.tick(),250),addEventListener("pagehide",()=>this.bye(!0))}reset(){this.job++,this.up?.close();for(let t of[...this.links?.values()||[]])t.close();this.peer?.destroy(),this.peer=this.up=null,this.links=new Map,this.R=null,this.offset=0,this.pings=[],this.pingT=0,this.latest=new Map,this.flushT=0,this.flushing=0,this.away={},this.hitT={},this.active={},this.tickT=ke()}now(){return ke()+this.offset}get isHost(){return!!this.R&&this.R.host===this.pid}get self(){return this.R?.members.find(t=>t.pid===this.pid)}get rtt(){return this.pings.length?Math.min(...this.pings.map(t=>t.rtt)):0}open(t){return new Promise((e,n)=>{let s=t?new Cc(t,{config:By,debug:0}):new Cc({config:By,debug:0}),r=!1,o=setTimeout(()=>a("service"),9e3),a=c=>{r||(r=!0,clearTimeout(o),s.destroy(),n(new Error(c)))};s.on("open",()=>{r||(r=!0,clearTimeout(o),e(s))}),s.on("error",c=>{c.type==="unavailable-id"?a("taken"):c.type==="browser-incompatible"?a("browser"):c.type!=="peer-unavailable"&&a("service")}),s.on("disconnected",()=>{r&&setTimeout(()=>{if(!s.destroyed&&s.disconnected)try{s.reconnect()}catch{}},2500)})})}async seek(t,e,n){let s=this.job,r=[],o=new Set,a=e.flat(),c=!1,l=null,h=p=>{if(p.type==="peer-unavailable")for(let y of a)p.message.includes(y)&&o.add(y)};t.on("error",h);let u=p=>{let y=t.connect(p,{serialization:"raw",reliable:!0});y&&(r.push(y),y.on("open",()=>{l||=y}))};e[0].forEach(u);let f=ke(),d=!e[1];for(;!l&&ke()-f<n&&s===this.job&&(await Ju(.05),r.some(p=>p.peerConnection?.remoteDescription)&&(c=!0),!d&&!c&&ke()-f>1.3&&(d=!0,e[1].forEach(u)),!(d&&!c&&o.size>=a.length)););t.off("error",h);for(let p of r)p!==l&&p.close();if(s!==this.job)throw l?.close(),new Error("stopped");if(!l)throw new Error(c?"blocked":"nobody");return new ju(l,this)}async create(t,e,n,s){this.reset();let r=this.job;for(let o=0;;o++){let a=s||Mm(6),c;try{c=await this.open(As(a,0))}catch(l){if(l.message!=="taken"||o>2)throw l;if(s&&await Ju(1.5),r!==this.job)throw new Error("stopped");continue}if(r!==this.job)throw c.destroy(),new Error("stopped");return this.host(c,{code:a,epoch:0,host:this.pid,phase:"lobby",level:Ku(n),race:0,t0:0,over:0,fins:[],members:[{pid:this.pid,slot:0,n:0,name:Ir(t),skin:Rc(e),racing:!1,ready:!1,away:!1,wins:0}]}),this.R}}async join(t,e,n){this.reset();let s=this.job;if(this.hello={name:Ir(e),skin:Rc(n)},t=Lr(t),t.length!==6)throw new Error("code");let r=await this.open();if(s!==this.job)throw r.destroy(),new Error("stopped");this.peer=r;for(let o=0;;o++){try{return await this.enter(await this.seek(r,[[As(t,0)],[1,2,3].map(a=>As(t,a))],14))}catch(a){if(s!==this.job)throw new Error("stopped");if(a.message!=="again"||o>3)throw this.reset(),a}if(o===2?(this.pid=Mm(12),Pr.set("pid",this.pid)):await Ju(1.2),s!==this.job)throw new Error("stopped")}}enter(t){return new Promise((e,n)=>{let s=this.job,r=!1,o=setTimeout(()=>{r||t.close()},6e3);t.onclose=()=>{clearTimeout(o),r?this.up===t&&(this.up=null,s===this.job&&this.lost(!1)):n(new Error("blocked"))},t.onmsg=a=>{if(a.k==="no"&&!r)clearTimeout(o),t.onclose=null,t.close(),n(new Error(["full","version","again"].includes(a.why)?a.why:"blocked"));else if(a.k==="q")this.pong(a);else if(a.k==="room"){let c=RE(a.R);if(!c||!c.members.some(l=>l.pid===this.pid))return;if(!r){if(s!==this.job)return t.close();r=!0,clearTimeout(o),this.up=t,Number.isFinite(a.now)&&!this.R&&(this.offset=a.now-ke()),this.pings=[],this.pingT=0}this.set(c),e(c)}else if(r)a.k==="hit"?this.on.hit(a):a.k==="bye"&&this.up===t&&(this.up=null,t.onclose=null,t.close(),this.lost(!0));else return},t.onfast=a=>{let c=new DataView(a);if(!(!r||c.byteLength<2||(c.byteLength-2)%Cs||c.getUint8(0)!==1||c.getUint8(1)!==(this.R.race&255)))for(let l=2;l<c.byteLength;l+=Cs)c.getUint8(l)<Rr&&this.on.snap(c.getUint8(l),new DataView(a,l,Cs))},t.send({k:"hello",v:Fy,pid:this.pid,...this.hello})})}set(t){let e=this.R;this.R=t,this.news(e,t),this.on.room(t,e)}news(t,e){if(t){for(let n of e.members)!t.members.some(s=>s.pid===n.pid)&&n.pid!==this.pid&&this.on.note(`${n.name} is here`);for(let n of t.members)e.members.some(s=>s.pid===n.pid)||this.on.note(`${n.name} left`);t.host!==e.host&&e.host===this.pid&&this.on.note("You run the room now")}}async lost(t){let e=++this.job,n=this.R,s=(n.epoch+1)%bm,r=n.members.filter(u=>u.pid!==n.host).sort((u,f)=>u.n-f.n),o=r.findIndex(u=>u.pid===this.pid),a=ke()+(t?0:3.5)+o*9,c=this.self,l=()=>e!==this.job;this.on.wait("Reconnecting"),this.hello={name:c.name,skin:c.skin};let h=async()=>{if(this.peer&&!this.peer.destroyed&&!this.peer.disconnected)return;this.peer?.destroy(),this.peer=null;let u=await this.open();if(l())throw u.destroy(),new Error("stopped");this.peer=u};for(;ke()<a&&!l();)try{return await h(),await this.enter(await this.seek(this.peer,[t?[As(n.code,s)]:[As(n.code,s),As(n.code,n.epoch)]],Math.max(.5,Math.min(7,a-ke())))),this.on.wait("")}catch(u){if(l())return;if(u.message==="full")return this.fail("The room is full.");await Ju(.4)}if(!l()){try{let u=await this.open(As(n.code,s));if(l())return u.destroy();this.peer?.destroy();let f=structuredClone(this.R);return f.members=f.members.filter(d=>d.pid!==n.host),f.host=this.pid,f.epoch=s,this.on.wait(""),this.host(u,f)}catch(u){if(l())return;if(u.message==="taken")try{return await h(),await this.enter(await this.seek(this.peer,[[As(n.code,s)]],9)),this.on.wait("")}catch{if(l())return}}this.fail("Connection lost. You are out of the room.")}}fail(t){this.reset(),this.on.wait(""),this.on.down(t)}host(t,e){this.peer=t;let n=ke();this.links=new Map,this.away={};for(let s of e.members)s.pid!==this.pid&&(this.away[s.pid]=n,s.away=!0);this.tickT=this.loadT=this.raceT=n,this.active={},t.on("connection",s=>this.accept(s)),this.set(e)}accept(t){if(this.links.size>=Rr+6||t.serialization!=="raw")return t.close();t.on("open",()=>{let e=new ju(t,this);this.links.set(e,e);let n=setTimeout(()=>{e.pid||e.close()},8e3),s=r=>{e.send({k:"no",why:r}),setTimeout(()=>e.close(),600)};e.onclose=()=>{clearTimeout(n),this.links.delete(e);let r=e.pid&&this.R?.members.find(o=>o.pid===e.pid);r&&this.isHost&&(r.away=!0,this.away[r.pid]=ke(),this.push())},e.onmsg=r=>{if(!this.isHost)return;if(!e.pid)return this.greet(e,r,s);if(r.k==="p")return e.send({k:"q",t:r.t,h:this.now()});if(r.k==="bye"&&r.soft)return e.close();if(r.k==="bye")return e.pid=null,this.drop(e.slot),e.close();let o=this.R.members.find(a=>a.pid===e.pid);o&&this.act(o,r)},e.onfast=r=>{if(!e.pid||!this.isHost||r.byteLength!==Cs+2)return;let o=new DataView(r);if(o.getUint8(0)!==1||o.getUint8(1)!==(this.R.race&255))return;let a=r.slice(2),c=new DataView(a);c.setUint8(0,e.slot),this.relay(e.slot,a),this.on.snap(e.slot,c)}})}greet(t,e,n){if(e.k!=="hello")return;if(e.v!==Fy)return n("version");if(!Pc(e.pid)||e.pid===this.pid)return n("again");let s=this.R,r=structuredClone(s),o=[...this.links.values()].find(c=>c.pid===e.pid),a=s.members.find(c=>c.pid===e.pid);if(o){if(ke()-o.last<2.5)return n("again");o.pid=null,o.close()}if(a)a.away=!1;else{let c=new Set(s.members.map(h=>h.slot));if(c.size>=Rr)return n("full");let l=0;for(;c.has(l);)l++;a={pid:e.pid,slot:l,n:Math.max(...s.members.map(h=>h.n))+1,name:this.unique(Ir(e.name)),skin:Rc(e.skin),racing:!1,ready:!1,away:!1,wins:0},s.members.push(a)}t.pid=a.pid,t.slot=a.slot,delete this.away[a.pid],this.news(r,s),this.push()}unique(t){let e=n=>this.R.members.some(s=>s.name===n);if(!e(t))return t;for(let n=2;;n++)if(!e(`${t.slice(0,10)} ${n}`))return`${t.slice(0,10)} ${n}`}drop(t){let e=this.R,n=structuredClone(e);e.members=e.members.filter(s=>s.slot!==t),this.news(n,e),this.check(),this.push()}push(){if(this.isHost){for(let t of this.links.values())t.pid&&t.send({k:"room",R:this.R,now:this.now()});this.on.room(this.R,this.R)}}act(t,e){let n=this.R;if(e.k==="ready"&&e.race===n.race&&n.phase==="load"&&!t.ready)t.ready=!0,this.check(),this.push();else if(e.k==="fin"&&e.race===n.race&&n.phase==="race"&&t.racing&&Number.isFinite(e.t)&&Number.isFinite(e.style)&&!n.fins.some(s=>s.pid===t.pid)){if(e.t<4||e.t>this.now()-n.t0+1.5)return;n.fins.length||(n.over=this.now()+CE),n.fins.push({pid:t.pid,slot:t.slot,name:t.name,t:Math.floor(e.t*100)/100,style:rs(Math.round(e.style),0,99999)}),n.fins.sort((s,r)=>s.t-r.t),this.check(),this.push()}else if(e.k==="skin"&&t.skin!==e.skin)t.skin=Rc(e.skin),this.push();else if(e.k==="hit"&&n.phase==="race"&&Number.isInteger(e.to)&&Array.isArray(e.n)&&Number.isFinite(e.j)&&!(ke()-this.hitT[t.slot]<.1)){this.hitT[t.slot]=ke();let s={k:"hit",from:t.slot,to:e.to,n:e.n.slice(0,3),j:e.j};for(let r of this.links.values())r.pid&&r.pid!==t.pid&&r.send(s);t.pid!==this.pid&&this.on.hit(s)}}tell(t){this.R&&(this.isHost?this.act(this.self,t):this.up?.send(t))}check(){let t=this.R,e=t.members.filter(n=>n.racing);if(t.phase==="load"&&(e.every(n=>n.ready||n.away)||ke()-this.loadT>12))return t.phase="race",t.t0=this.now()+4,t.over=0,this.raceT=ke()+4,this.active={},!0;if(t.phase==="race"&&(e.every(n=>t.fins.some(s=>s.pid===n.pid))||t.over&&this.now()>t.over||this.now()>t.t0+Tm)){t.phase="done";let n=e.length>1&&t.members.find(s=>s.pid===t.fins[0]?.pid);n&&n.wins++;for(let s of t.members)s.ran=s.racing,s.racing=s.ready=!1;return!0}return!1}end(){!this.isHost||this.R.phase!=="race"||(this.R.over=this.now()-1,this.check(),this.push())}idle(){let t=this.R;if(t.phase!=="race"||t.fins.length)return;let e=ke(),n=t.members.every(s=>!s.racing||e-(this.active[s.slot]??this.raceT)>Oy);if(n&&!t.over)t.over=this.now()+Oy;else if(!n&&t.over)t.over=0;else return;this.push()}start(t){let e=this.R;if(!(!this.isHost||e.phase==="load"||e.phase==="race")){Object.assign(e,{phase:"load",level:Ku(t),race:e.race+1,t0:0,over:0,fins:[]});for(let n of e.members)n.racing=!n.away,n.ready=!1;this.latest.clear(),this.loadT=ke(),this.push()}}pick(t){this.isHost&&(this.R.phase==="lobby"||this.R.phase==="done")&&(this.R.level=Ku(t),this.push())}snap(t){this.R&&(this.isHost?this.relay(this.self.slot,t.slice(2)):this.up?.fast(t.slice(0)))}relay(t,e){e.byteLength===Cs&&new DataView(e).getUint8(1)&4&&(this.active[t]=ke()),this.latest.set(t,e);let n=ke()-this.flushT;n>.024?this.flush():this.flushing||(this.flushing=setTimeout(()=>this.flush(),(.024-n)*1e3))}flush(){if(clearTimeout(this.flushing),this.flushing=0,this.flushT=ke(),!!this.R){for(let t of this.links.values()){let e=[...this.latest].filter(([s])=>s!==t.slot);if(!t.pid||!e.length)continue;let n=new Uint8Array(2+e.length*Cs);n[0]=1,n[1]=this.R.race&255,e.forEach(([,s],r)=>n.set(new Uint8Array(s),2+r*Cs)),t.fast(n.buffer)}this.latest.clear()}}pong(t){let e=ke();if(!Number.isFinite(t.t)||!Number.isFinite(t.h)||t.t>e||e-t.t>5)return;let n=e-t.t;this.pings.push({rtt:n,off:t.h+n/2-e}),this.pings.length>12&&this.pings.shift(),this.offset=this.pings.reduce((s,r)=>r.rtt<s.rtt?r:s).off}tick(){let t=ke(),e=t-this.tickT;if(this.tickT=t,!!this.R&&(this.up&&(t-this.pingT>(this.pings.length<6?.2:1)&&(this.pingT=t,this.up.send({k:"p",t})),e>3&&(this.up.last=Math.max(this.up.last,t-5)),t-this.up.last>7&&this.up.close()),!!this.isHost)){if(e>7&&this.R.members.length>1)return void this.wake();for(let n of[...this.links.values()])t-n.last>7&&n.close();for(let n in this.away){let s=this.R.members.find(r=>r.pid===n);t-this.away[n]<=(s?.racing?20:10)||(delete this.away[n],s&&this.drop(s.slot))}this.check()&&this.push(),this.idle()}}async wake(){let t=this.R,e=this.self,n=++this.job,s,r=!1;this.hello={name:e.name,skin:e.skin},this.on.wait("Reconnecting");try{s=await this.open();let o=await this.seek(s,[[As(t.code,(t.epoch+1)%bm)]],6);r=!0;for(let a of[...this.links.values()])a.onclose=null,a.close();this.links=new Map,this.peer.destroy(),this.peer=s,await this.enter(o),this.on.wait("")}catch{if(n!==this.job)return;if(r)return this.fail("Connection lost. You are out of the room.");s?.destroy(),this.on.wait("")}}bye(t){if(this.R)if(this.isHost)for(let e of this.links.values())e.send({k:"bye"});else this.up?.send(t?{k:"bye",soft:1}:{k:"bye"})}leave(){this.bye();let{up:t,links:e,peer:n}=this;t&&(t.onclose=null);for(let s of e.values())s.onclose=null;this.up=this.peer=null,this.links=new Map,this.reset(),setTimeout(()=>{t?.close();for(let s of e.values())s.close();n?.destroy()},400+this.lag*1500)}},Ic={service:"The connection service does not answer. Playing alone still works.",nobody:"No room with that code. Check it with your friend.",code:"A room code has six letters and numbers.",full:"That room is full. Eight is the limit.",version:"You and your friend have different versions. Reload the page, both of you.",again:"Still leaving the room from before. Try again in a moment.",browser:"This browser cannot connect to other players.",blocked:"Found the room, but your two networks do not let you connect directly. School, guest and some mobile networks do that. Try another network."};var wm=2.4,tf=1.45,PE=5,IE=new C(0,-1,0),Am=new WeakMap;function LE(i,t){if(Am.has(i))return Am.get(i);let e=t.start,n=new C(Math.cos(e.yaw),0,-Math.sin(e.yaw)),s=new C(Math.sin(e.yaw),0,Math.cos(e.yaw)),r=new C(...e.p),o=[],a=[],c=h=>{let u=i.ray(h.clone().setY(r.y+1.5),IE,60);return u&&u.normal.y>.9&&u.mat!==PE?u.point.y:null},l=c(r)??r.y-tf;for(let h=-3;h<=5;h++)for(let u=-5;u<=5;u++)o.push({x:u-.5,b:h,d:Math.abs(u-.5)+(h<0?1.5-h*2:h*1.6)});o.sort((h,u)=>h.d-u.d||h.x-u.x);for(let h of[.6,4])for(let u of o){if(a.length===8)break;let f=r.clone().addScaledVector(n,u.x*wm).addScaledVector(s,u.b*wm),d=c(f);if(d===null||Math.abs(d-l)>h||(f.y=d+tf,a.some(g=>g.distanceTo(f)<wm-.1)||i.closest(f,.8)||i.closest(f.clone().setY(f.y+1),.8)||i.ray(f,new C(0,1,0),12)))continue;let p=f.clone().sub(r),y=p.length();y>.1&&i.ray(r.clone().setY(l+tf+.4),p.setY(0).normalize(),y)||a.push(f)}for(;a.length<8;)a.push(r.clone().setY(l+tf));return Am.set(i,a),a}var Cm=(i,t,e)=>({...t.start,p:LE(i,t)[e].toArray()});var Lc=new C,Go=new C,ky=new C,zy=1/60,DE=.4;function Vy(i,t,e,n,s){if(e=Math.max(0,Math.min(DE,e)),n.copy(i.p),Lc.copy(i.nose),i.landed)return s?.copy(Lc),n;Go.copy(i.v);let r=i.turn.length();r>.05&&ky.copy(i.turn).divideScalar(r);for(let o=0;o<e;o+=zy){let a=Math.min(zy,e-o);r>.05&&o<.15&&Lc.applyAxisAngle(ky,r*a),i.on&&Go.addScaledVector(Lc,t.thrust*a),Go.y-=t.gravity*a,Go.multiplyScalar(1-t.drag*Go.length()*a),n.addScaledVector(Go,a)}return s?.copy(Lc),n}var Vt=i=>document.getElementById(i),ze=(i=0,t=0,e=0)=>new C(i,t,e),nf=ze(0,1,0),aI=ze(),Rn=(i,t,e)=>Math.max(t,Math.min(e,i)),Rm=(i,t)=>i+Math.random()*(t-i),Dc=["#ffe21a","#57c7ff","#ff7a5c","#8be06a","#e59bff","#ffb04a","#6ff0d8","#ff9ec4"],NE={ready:0,fly:1,dead:2,done:3,watch:3},UE=.65,FE=5,Hy=22,Gy=260,OE=1.15,sf=2.5,BE=1.3,kE=.05,zE=.02,je=ze(),Mi=ze(),os=ze(),Rs=ze(),ef=ze(),Dr=ze(),VE=ze(),HE=ze(),Tn=(i,t,e)=>{let n=document.createElement(i);return t&&(n.className=t),e!==void 0&&(n.textContent=e),n};function GE(i,t,e,n,s){let r=os.copy(i).sub(e),o=t.dot(n),a=t.dot(r),c=n.dot(r),l=1-o*o,h=l>1e-4?Rn((o*c-a)/l,-1,1):0,u=Rn(o*h+c,-1,1);return h=Rn(o*u-a,-1,1),s.copy(r).addScaledVector(t,h).addScaledVector(n,-u),s.length()}var Pm=class{constructor(t,e){this.c=t,this.pid=e.pid,this.slot=e.slot,this.skin=e.skin,this.p=ze(),this.v=ze(),this.turn=ze(),this.nose=ze(0,1,0),this.ahead=ze(0,1,0),this.pos=ze(),this.prev=ze(),this.dir=ze(0,1,0),this.err=ze(),this.push=ze(),this.tail=ze(),this.lastTail=ze(),this.t=-1e9,this.seen=-1e9,this.state=0,this.flags=0,this.em=0,this.prog=this.rate=0,this.hitT=this.passT=this.inside=-9,this.shown=!1,this.near=1e9;let n=()=>Rn(1-this.near/45,0,1);this.m=new bo(t.gfx.scene,{cue:(r,o)=>{let a=n();a>.05&&t.snd.play(r,o*(t.GAIN[r]||1)*a*a,1,t.pan(this.pos))},puff:(r,o)=>t.fx.cig(r,o),confetti:r=>t.fx.confetti(r)}),this.m.setSkin(e.skin);let s=new Ge(new vs(.4,.4,.2,this.m.skin.sides||12),new jn({color:Dc[e.slot],emissive:Dc[e.slot],emissiveIntensity:.35}));s.position.y=.62,this.m.body.add(s),this.tag=Tn("div","tag px",e.name),this.tag.style.color=Dc[e.slot],Vt("tags").append(this.tag)}place(t){for(let e of[this.p,this.pos,this.prev])e.set(...t.p);for(let e of[this.nose,this.ahead,this.dir])e.copy(nf)}read(t,e,n){let s=t.getFloat32(4),r=t.getFloat32(8),o=t.getFloat32(12),a=t.getFloat32(16);if(![s,r,o,a].every(Number.isFinite)||Math.abs(r)+Math.abs(o)+Math.abs(a)>9e3||s<=this.t||s>e+1)return;let c=s-this.t,l=t.getUint8(1),h=l&3,u=this.state;je.set(t.getInt16(20),t.getInt16(22),t.getInt16(24)).multiplyScalar(.01),je.clampLength(0,Gy);let f=u===1&&this.shown;f&&(Mi.copy(je),Rs.copy(this.guess(e,ef)).add(this.err),je.copy(Mi)),this.p.set(r,o,a),this.v.copy(je),je.set(t.getInt8(26),t.getInt8(27),t.getInt8(28)),je.lengthSq()>100&&this.nose.copy(je).normalize(),this.turn.set(t.getInt8(32),t.getInt8(33),t.getInt8(34)).multiplyScalar(.04),this.t=s,this.seen=n,this.flags=l,this.state=h;let d=t.getUint16(30)/20,p=(d-this.prog)/c;this.rate=c<.5&&h===1&&u===1&&Math.abs(p)<Gy?this.rate+(p-this.rate)*.4:0,this.prog=d,this.guess(e,ef),f&&this.err.copy(Rs).sub(ef),(!f||h!==1||this.err.length()>14+this.v.length()*.1)&&(this.err.set(0,0,0),this.prev.copy(ef),this.jump=!0),u===1&&h===2&&this.c.far("crash",this.p,.75,()=>{this.m.stop(),this.c.fx.boom(this.p,!1,this.p.y-6)}),u!==3&&h===3&&u&&this.c.far("boom",this.p,.7,()=>this.c.fx.boom(this.p,!0,this.p.y-1.2));let y=t.getUint8(2);if(y!==this.em){this.em=y;let g=Ts[(y&15)-1];g?this.m.play(g.id):this.m.stop()}}get on(){return!!(this.flags&4)&&this.state===1}get landed(){return!!(this.flags&16)||this.state!==1}guess(t,e){Vy(this,We,t-this.t,e,this.ahead);let n=je.copy(e).sub(this.p).length();if(n<.3)return e;let s=this.c.level.world.ray(this.p,je.divideScalar(n),n+.5);if(s){let r=je.copy(e).sub(s.point).dot(s.normal);r<.5&&e.addScaledVector(s.normal,.5-r)}return e}along(t){return this.prog+this.rate*Rn(t-this.t,0,.5)}get solid(){return this.shown&&this.state===1&&!(this.flags&32)}frame(t,e,n,s,r){let o=this.t>-1e8,a=n-this.seen<1;this.shown=this.state<2&&(o?a:e<1),this.near=this.pos.distanceTo(s.position),this.prev.copy(this.pos),o&&(this.push.multiplyScalar(Math.exp(-t*6)),this.err.multiplyScalar(Math.exp(-t*9)).addScaledVector(this.push,t),this.guess(e,this.pos).add(this.err)),this.jump&&(this.prev.copy(this.pos),this.lastTail.copy(this.pos),this.jump=!1),this.dir.lerp(this.ahead,1-Math.exp(-t*20)).normalize();let c=this.m;if(c.root.visible=this.shown&&!(this.flags&32&&e>sf&&r*9%1<.35),!this.shown)return;c.update(t,this.pos,this.dir,je.setFromMatrixColumn(s.matrixWorld,0),r),c.root.updateMatrixWorld(),c.tail(this.tail);let l=this.on;l&&this.near<260&&this.c.fx.exhaust(this.lastTail,this.tail,this.dir,this.v,c.skin.flame||"fire",this.near>90?t*.5:t),this.lastTail.copy(this.tail),c.finMat.emissiveIntensity+=((l?1:0)-c.finMat.emissiveIntensity)*(1-Math.exp(-t*20))}name(t,e,n,s){let r=this.tag.style;if(!this.shown){r.display="none";return}je.copy(this.pos).applyMatrix4(t.matrixWorldInverse);let o=-je.z;if(je.y+=1.5,je.applyMatrix4(t.projectionMatrix),o<1.5||Math.abs(je.x)>1.05||Math.abs(je.y)>1.05){r.display="none";return}r.display="block",r.opacity=s?0:o>140?.6:1,r.transform=`translate(${Math.round((je.x+1)/2*e)}px,${Math.round((1-je.y)/2*n)}px) translate(-50%,-100%)`}gone(){this.tag.remove(),this.c.gfx.scene.remove(this.m.root),this.m.root.traverse(t=>{t.geometry?.dispose(),t.material?.map?.dispose(),t.material?.dispose?.()})}},rf=class{constructor(t){this.c=t,this.on=this.watching=!1,this.ghosts=new Map,this.race=this.even=0,this.busy="",this.err="",this.done=0,this.buf=new ArrayBuffer(Cs+2),t.far=(e,n,s,r)=>{let o=n.distanceTo(t.gfx.cam.position);o<320&&r?.();let a=Rn(1-o/150,0,1);a>.05&&t.snd.play(e,s*a*a,Rm(.94,1.05),t.pan(n))},this.net=new Qu({room:e=>this.room(e),snap:(e,n)=>this.ghost(e)?.read(n,this.T,performance.now()/1e3),hit:e=>this.hit(e),note:e=>this.note(e),wait:e=>{this.waiting=e,this.note(e,e?1e9:.01)},down:e=>{this.stop(),this.err=e,t.menu("room"),this.fill()}}),this.wire(),setInterval(()=>this.board(),200)}get T(){return this.net.R?.t0&&this.net.R.phase!=="load"?this.net.now()-this.net.R.t0:-99}ghost(t){return this.on?this.ghosts.get(t):null}far(...t){this.c.far(...t)}note(t,e=2.6){let n=Vt("note");n.textContent=t||this.waiting||"",clearTimeout(this.noteT),e<1e6&&(this.noteT=setTimeout(()=>{n.textContent=this.waiting||""},e*1e3))}room(t){let e=this.net.self;if(!e)return;let n=t.phase;if(document.body.classList.toggle("host",this.net.isHost),(n==="load"||n==="race")&&e.racing&&this.race!==t.race?this.enter(!1):this.on&&this.race===t.race&&(n==="load"&&this.loaded&&!e.ready&&this.net.tell({k:"ready",race:t.race}),n==="race"&&this.fin&&e.racing&&!t.fins.some(s=>s.pid===e.pid)&&this.net.tell({k:"fin",race:t.race,...this.fin}),n==="race"&&!e.racing&&!this.watching&&this.loaded&&this.watch()),this.on&&this.race!==t.race&&(this.stop(),this.show()),this.on&&(n==="done"||n==="lobby")&&!this.closing){this.closing=!0;let s=this.race;setTimeout(()=>{this.on&&this.race===s&&(this.stop(),this.show())},this.c.sim?.state==="done"?2300:1300)}this.on&&this.cast(),(n==="lobby"||n==="done")&&this.c.prefetch(t.level),this.fill()}async enter(t){let e=this.net.R,n=this.race=e.race,s=this.net.self;this.on=!0,this.watching=t,this.loaded=this.closing=!1,this.fin=null,this.safe=sf,this.last="ready",this.waits=!0,this.sentT=0,this.shotT=-9,this.count=9,this.follow1=this.yaw=null,this.tilt=0,this.look=ze(),this.emo=null,this.seq=0,this.places=[],this.landT=0,this.dismiss(),this.label("Checkpoint"),document.body.classList.toggle("race",!0),document.body.classList.toggle("watch",t);try{await this.c.load(e.level,r=>({...r.meta,start:Cm(r.world,r.meta,s.slot)}))}catch(r){r.message!=="stale"&&this.on&&this.race===n&&(this.leave(),this.err="Could not load that route.",this.c.menu("room"),this.fill());return}!this.on||this.race!==n||(this.loaded=!0,this.safe=Math.max(sf,this.T+sf),this.cast(),t||this.net.R.fins.some(r=>r.pid===this.net.pid)?this.watch():this.net.tell({k:"ready",race:n}))}cast(){if(!this.loaded||!this.net.R)return;let t=this.net.R.members.filter(n=>n.racing&&n.pid!==this.net.pid),e=this.c.level;for(let[n,s]of this.ghosts)t.some(r=>r.slot===n&&r.pid===s.pid)||(s.shown&&this.c.fx.puff(s.pos,14,6,1.6),s.gone(),this.ghosts.delete(n));for(let n of t)if(!this.ghosts.has(n.slot)){let s=new Pm(this.c,n);s.place(Cm(e.world,e.meta,n.slot)),this.ghosts.set(n.slot,s)}}dismiss(){for(let t of this.ghosts.values())t.gone();this.ghosts.clear()}label(t){for(let e of[Vt("cRestart"),document.querySelector("#pause [data-go=restart]")])e.textContent=t,e.setAttribute("aria-label",t)}stop(){this.on=this.watching=!1,this.dismiss(),this.label("Restart"),document.body.classList.remove("race","watch"),this.c.sim&&(this.c.sim.state="watch",this.c.missile.stop())}show(){this.c.input.clear(),this.opened=performance.now(),this.fill(),this.c.show("room"),document.activeElement?.blur?.()}leave(){this.stop(),this.net.leave(),this.busy=this.err="",this.waiting="",this.note("",.01),this.url("")}clock(t){let e=this.c.sim,n=this.T;if(e.state==="watch")return e.time=Math.max(0,n),0;if(e.state==="done")return 0;if(e.state==="ready")if(n>=0&&this.loaded)e.launch();else return t;let s=n-e.time-this.c.acc;return Math.abs(s)>.3?(e.time=Math.max(0,e.time+s),t):Math.max(0,t+Rn(s,-t,t)*.15)}frame(t,e){let n=this.c.sim,s=this.T,r=performance.now()/1e3,o=this.c.gfx.cam;if(n.state==="ready"){let u=Math.ceil(-s);this.c.msg(u>20?"WAITING FOR THE OTHERS":u>3?"GET READY":String(u),.2),u<this.count&&(u<=3&&this.c.snd.play("click",.35,u===1?.8:.7),this.count=u)}n.state==="fly"&&this.last==="dead"&&(this.waits=!0),this.last=n.state,n.state==="fly"&&this.waits&&(n.landed?this.safe=Math.max(this.safe,s+BE):this.waits=!1);let a=this.landT;this.landT=n.state==="fly"&&n.landed&&s>4?a+t:0,a<1.2&&this.landT>=1.2&&this.note(this.c.input.touch?"Thrust to take off again":"Space to take off again");let c=s-this.even-t;this.even=Math.abs(c)>.25?s:this.even+t+c*(1-Math.exp(-t*4));for(let u of this.ghosts.values())u.frame(t,this.even,r,o,e);n.state==="fly"&&this.knock(t,r),this.mine||=ze(),this.mine.copy(this.c.rp),this.nose0||=ze(0,1,0),this.turn||=ze(),this.turn0||=ze();let l=n.time-this.time0;l>.004?(this.turn.crossVectors(this.nose0,n.nose).multiplyScalar(l<.2?1/l:0).clampLength(0,5),this.nose0.copy(n.nose),this.time0=n.time):l>=0||(this.time0=n.time);let h=n.state==="fly"&&(n.thrusting!==this.thrust0||this.turn.distanceTo(this.turn0)>1.5);r-this.sentT>=(h?zE:n.state==="fly"||n.state==="ready"?kE:.25)-.004&&s>-20&&!this.net.self?.away&&(!this.watching||this.fin)&&(this.sentT=r,this.thrust0=n.thrusting,this.turn0.copy(this.turn),this.send(s))}send(t){let e=this.c.sim,n=new DataView(this.buf),s=2,r=this.c.missile,o=a=>Rn(Math.round(a*100),-32e3,32e3);r.emote&&(r.emote!==this.emo||r.t<this.emoT)&&(this.seq=this.seq+1&15),this.emo=r.emote,this.emoT=r.t,n.setUint8(0,1),n.setUint8(1,this.net.R.race&255),n.setUint8(s,this.net.self.slot),n.setUint8(s+1,NE[e.state]|(e.thrusting?4:0)|(e.landed?16:0)|(t<this.safe?32:0)),n.setUint8(s+2,r.emote?Ts.indexOf(r.emote)+1|this.seq<<4:0),n.setFloat32(s+4,e.state==="fly"?e.time:t),e.pos.toArray().forEach((a,c)=>n.setFloat32(s+8+c*4,a)),e.vel.toArray().forEach((a,c)=>n.setInt16(s+20+c*2,e.state==="fly"?o(a):0)),e.nose.toArray().forEach((a,c)=>n.setInt8(s+26+c,Math.round(a*127))),n.setUint16(s+30,Rn(e.progS*20,0,65535)),this.turn.toArray().forEach((a,c)=>n.setInt8(s+32+c,Math.round(a*25))),this.net.snap(this.buf)}knock(t,e){let n=this.c.sim,s=this.T,r=this.c.rp,o=this.mine||r;for(let a of this.ghosts.values()){let c=a.pos.distanceTo(r);if(!a.solid||s<this.safe){a.inside=c<2.5?e:-9;continue}if(e-a.inside<1.5){if(c<2.2)continue;a.inside=-9}let l=je.copy(n.vel).sub(a.v).length(),h=je.copy(r).sub(o).sub(Mi.copy(a.pos).sub(a.prev)).length(),u=Rn(Math.ceil(h/.7),2,14);if(c<9&&e-a.passT>1.4&&l>24&&(a.passT=e,this.c.snd.play("whoosh",.4,Rm(.95,1.2),this.c.pan(a.pos))),c>4+h||e-a.hitT<.4)continue;let f=!1;for(let p=1;p<=u&&!f;p++)f=GE(VE.lerpVectors(o,r,p/u),n.nose,HE.lerpVectors(a.prev,a.pos,p/u),a.dir,Dr)<OE;if(!f)continue;Dr.lengthSq()<.01&&Dr.set(1,0,0).multiplyScalar(this.net.self.slot>a.slot?1:-1),Dr.normalize();let d=Rn(-je.copy(n.vel).sub(a.v).dot(Dr)*UE,FE,Hy);a.hitT=e,this.shove(Dr,d,a),this.net.tell({k:"hit",to:a.slot,n:Dr.toArray().map(p=>Math.round(p*100)/100),j:Math.round(d*10)/10})}}shove(t,e,n){let s=this.c.sim;s.vel.addScaledVector(t,e),s.landed&&(s.landed=!1,s.vel.y=Math.max(s.vel.y,5),this.c.missile.stop()),s.nose.addScaledVector(t,e/90).normalize(),s.shieldT=s.time+.9,n.push.addScaledVector(t,-e),Rs.copy(this.c.rp).add(n.pos).multiplyScalar(.5),this.c.fx.bump(Rs,t),this.c.snd.play("bump"+(1+Math.random()*3|0),Rn(e/18,.35,.9),Rm(.88,1.1)),this.c.shake(e/30),this.c.input.touch&&navigator.vibrate?.(25),this.knocks=(this.knocks||0)+1}hit(t){let e=this.ghost(t.from),n=this.net.self;if(!e||!n||!Array.isArray(t.n)||!t.n.every(Number.isFinite)||t.n.length!==3||!Number.isFinite(t.j))return;let s=performance.now()/1e3,r=this.c.sim;if(t.to!==n.slot){e.shown&&e.near<90&&this.c.far("bump1",e.pos,.5,()=>this.c.fx.bump(e.pos,nf));return}!r||r.state!=="fly"||this.T<this.safe||s-e.inside<1.5||s-e.hitT<.5||e.pos.distanceTo(r.pos)>12+je.copy(r.vel).sub(e.v).length()*.3||(Mi.set(...t.n),!(Mi.lengthSq()<.1)&&(e.hitT=s,this.shove(Mi.normalize().negate(),Rn(t.j,0,Hy),e)))}finish(){let t=this.c.sim;this.fin={t:Math.floor(t.time*100)/100,style:t.style},this.c.D.scrap+=40+Math.round(t.style/20),this.c.D.runs++,this.c.save.write(),this.net.tell({k:"fin",race:this.race,...this.fin})}reset(){this.c.screen==="pause"&&this.c.resume(),this.c.sim?.state==="fly"&&this.c.sim.crash("reset")}watch(){let t=this.c.sim;!this.on||!t||(t.state="watch",t.vel.set(0,0,0),this.watching=!0,this.c.missile.stop(),this.c.input.clear(),this.c.input.active=!1,document.body.classList.add("watch"))}next(t){let e=this.order().filter(n=>this.ghosts.get(n.slot)?.state<3).map(n=>n.slot);this.yaw=null,e.length&&(this.follow1=e[(e.indexOf(this.follow1)+t+e.length)%e.length])}key(t){if(!this.watching||!this.on)return!1;if(["ArrowRight","ArrowDown","Space","KeyD"].includes(t))this.next(1);else if(["ArrowLeft","ArrowUp","KeyA"].includes(t))this.next(-1);else return!1;return!0}follow(t){let e=this.c.gfx.cam,n=this.c.sim,s=this.c.level.world;this.on||(n.time+=t);let r=this.ghosts.get(this.follow1);if((!r||r.state===3)&&(this.follow1=this.order().map(o=>o.slot).find(o=>this.ghosts.get(o)?.state<3)??null,r=this.ghosts.get(this.follow1)),r&&this.on){let o=r.v,a=o.length(),c=Math.hypot(o.x,o.z);if(this.yaw??=c>3?Math.atan2(-o.x,-o.z):Math.hypot(r.dir.x,r.dir.z)>.1?Math.atan2(-r.dir.x,-r.dir.z):this.c.level.meta.start.yaw,c>4&&!r.landed){let f=Math.atan2(-o.x,-o.z)-this.yaw;this.yaw+=Rn(Math.atan2(Math.sin(f),Math.cos(f))*2.6*Math.min(1,c/20),-2.4,2.4)*t}let l=Rn(Math.atan2(r.landed?0:o.y,Math.max(c,9))*Math.min(1,a/18)*.6,-.95,.65),h=Math.cos(this.tilt+=(l-this.tilt)*(1-Math.exp(-t*3.2)));this.look.set(-Math.sin(this.yaw)*h,Math.sin(this.tilt),-Math.cos(this.yaw)*h);let u=0;for(let[f,d]of[[.32,0],[.9,0],[.7,1.2],[.7,-1.2],[2.5,0]]){Mi.set(-this.look.x-this.look.z*d,-this.look.y+f,-this.look.z+this.look.x*d).normalize();let p=s.ray(r.pos,Mi,12),y=p?p.distance-.6:11;if(y>u&&(u=y,os.copy(r.pos).addScaledVector(Mi,y)),u>5)break}u<3&&os.copy(r.pos).addScaledVector(nf,7),e.position.lerp(os,e.position.distanceTo(os)>60?1:1-Math.exp(-t*16)),Rs.copy(r.pos).addScaledVector(this.look,6)}else{let o=performance.now()/1e3*.12,a=22;this.yaw=null,os.copy(n.target).add(je.set(Math.sin(o)*a,8,Math.cos(o)*a)),Rs.copy(n.target).setY(n.target.y+2.5),Mi.copy(os).sub(Rs).normalize();let c=s.ray(Rs,Mi,a);c&&os.copy(c.point).addScaledVector(Mi,-1),e.position.lerp(os,e.position.distanceTo(os)>60?1:1-Math.exp(-t*3))}e.view&&e.clearViewOffset(),e.up.copy(nf),e.lookAt(Rs),e.fov=this.c.gfx.baseFov,e.updateProjectionMatrix(),this.c.rp.copy(e.position)}order(){let t=this.net.R;if(!t)return[];let e=this.c.sim?.state==="fly"?this.c.sim.time:this.T,n=a=>a.pid===this.net.pid?this.c.sim?.progS||0:this.ghosts.get(a.slot)?.along(e)||0,s=a=>{let c=t.fins.findIndex(l=>l.pid===a.pid);return c<0?99:c},r=a=>{let c=this.places?.indexOf(a.pid)??-1;return c<0?99:c},o=t.members.filter(a=>a.racing).sort((a,c)=>s(a)-s(c)||r(a)-r(c));for(let a=1;a<o.length;a++)for(let c=1;c<o.length;c++)s(o[c-1])===99&&n(o[c])>n(o[c-1])+2.5&&([o[c-1],o[c]]=[o[c],o[c-1]]);return this.places=o.map(a=>a.pid),o}tags(){let t=this.c.gfx.cam;t.updateMatrixWorld();for(let e of this.ghosts.values())e.name(t,innerWidth,innerHeight,this.watching&&e.slot===this.follow1)}board(){if(!this.on||!this.loaded||!this.net.R)return;let t=this.net.R,e=this.order(),n=e.findIndex(c=>c.pid===this.net.pid),s=Vt("rank"),r=innerWidth<700||innerHeight<500,o=r&&e.length>4?e.slice(Rn(n-1,0,e.length-4),Rn(n-1,0,e.length-4)+4):e;if(t.phase==="load"){s.textContent="";return}if(s.textContent="",n>=0){let c=Tn("div","place",String(n+1));c.append(Tn("small","",`/${e.length}`)),s.append(c)}for(let c of o){let l=t.fins.find(d=>d.pid===c.pid),h=this.ghosts.get(c.slot),u=Tn("div",c.pid===this.net.pid?"me":c.away||h&&this.T>1&&!h.shown&&h.state<2?"off":""),f=Tn("i");f.style.background=Dc[c.slot],u.append(Tn("b","",String(e.indexOf(c)+1)),f,Tn("span","",c.name)),l&&u.append(Tn("em","",this.c.fmt(l.t))),s.append(u)}let a=(t.over||t.t0+Tm)-this.net.now();t.phase==="race"&&a<41&&s.append(Tn("div","left",`Ends in ${Math.max(0,Math.ceil(a))}`)),this.watching&&(Vt("specName").textContent=this.ghosts.has(this.follow1)?`Watching ${t.members.find(c=>c.slot===this.follow1)?.name||""}`:"Waiting for the results")}hint(t){return this.watching?"":"<span>The clock starts by itself</span><br>"+(t?"<span>Left thumb turns the nose</span><span><b>Go</b> burns: tap it</span>":"<span><b>Space</b> burns: tap it</span><span><b>Arrows</b> turn the nose</span><span><b>R</b> back to the last checkpoint</span>")}wire(){let t=s=>()=>{this.c.snd.play("click",.28),s()};Vt("oName").value=this.c.D.name||"";for(let s of[Vt("oIn"),Vt("oName")])s.onkeydown=r=>{r.key==="Enter"?(r.preventDefault(),Lr(Vt("oIn").value).length===6?this.join():s===Vt("oName")?this.create():this.join()):r.key==="Escape"&&this.c.go("home")};Vt("oName").oninput=s=>{let r=Vt("oName").value,o=Em(r);!s.isComposing&&o!==r&&(Vt("oName").value=o)},Vt("oIn").oninput=()=>{let s=Vt("oIn").value;Vt("oIn").value=Lr(/room=/i.test(s)?s.split(/room=/i)[1]:s)},Vt("oNew").onclick=t(()=>this.create()),Vt("oJoin").onclick=t(()=>this.join()),Vt("oShare").onclick=t(()=>this.share());let e=s=>t(()=>{let r=Pe.findIndex(o=>o.id===this.net.R.level);this.net.pick(Pe[(r+s+Pe.length)%Pe.length].id)});Vt("oPrev").onclick=e(-1),Vt("oFwd").onclick=e(1);let n=s=>t(()=>{if(performance.now()-this.opened<700)return;this.c.full();let r=Pe.findIndex(o=>o.id===this.net.R.level);this.net.start(Pe[(r+s)%Pe.length].id)});Vt("oStart").onclick=n(0),Vt("oNext").onclick=n(1),Vt("oWatch").onclick=t(()=>{let s=this.net.R;s&&!this.on&&(s.phase==="race"||s.phase==="load")&&this.enter(!0)}),Vt("specPrev").onclick=()=>this.next(-1),Vt("specNext").onclick=()=>this.next(1),Vt("specMenu").onclick=()=>this.c.pause()}url(t){let e=new URL(location.href);t?e.searchParams.set("room",t):e.searchParams.delete("room"),Pr.set("room",t),history.replaceState(null,"",e)}link(){return`${location.origin}${location.pathname}?room=${this.net.R.code}`}async connect(t,e){if(this.busy)return;let n=this.c.D;n.name=Vt("oName").value.trim()?Ir(Vt("oName").value):"",this.c.save.write(),this.c.full(),this.err="",this.busy=e,this.fill();try{await t(n.name||"Pilot"),this.busy="",this.url(this.net.R.code),this.fill()}catch(s){if(s.message==="stopped")return;this.busy="",this.err=Ic[s.message]||Ic.service,this.url(""),Ic[s.message]||console.error(s),this.fill()}}create(){return this.connect(t=>this.net.create(t,this.c.D.skin,"green-halt"),"Opening a room")}join(){let t=Lr(Vt("oIn").value);return t.length!==6?(this.err=Ic.code,this.fill()):this.connect(e=>this.net.join(t,e,this.c.D.skin),"Looking for the room")}open(t){t=Lr(t);let e=Pr.get("room")===t;Vt("oIn").value=t,Vt("room").classList.add("asked"),this.fill(),this.c.show("room"),e?this.connect(async n=>{let s=this.c.D.skin;for(let r=0;r<3;r++)try{return await this.net.join(t,n,s)}catch(o){if(!(o.message==="nobody"&&r<2)&&!(o.message==="service"&&r<2)){if(o.message==="nobody")break;throw o}await new Promise(a=>setTimeout(a,1500))}return this.net.create(n,s,"green-halt",t)},"Back to the room"):this.c.D.name?this.join():(this.err="",Vt("oName").focus())}async share(){let t=this.link(),e=Vt("oShare"),n=s=>{e.textContent=s,setTimeout(()=>{e.textContent="Share link"},1800)};if(this.c.input.touch&&navigator.share){try{await navigator.share({title:"One Way Trip",text:"Race me in One Way Trip",url:t})}catch{}return}try{await navigator.clipboard.writeText(t),n("Link copied")}catch{prompt("Copy this link",t)}}go(t){return t==="end"?(this.net.end(),!0):(t==="home"&&(this.net.R||this.busy)&&this.leave(),t==="home"&&(this.err="",this.url(""),Vt("room").classList.remove("asked"),Vt("oIn").value=""),t==="room"&&this.fill(),!1)}fill(){let t=this.net.R,e=Vt("room"),n=this.net.isHost,s=!!t;e.dataset.v=s?"in":"enter";let r=Vt("oMsg");r.textContent=this.busy?this.busy+"...":this.err,r.className=this.err&&!this.busy?"bad":"";for(let p of["oNew","oJoin","oName","oIn"])Vt(p).disabled=!!this.busy;if(Vt("oBack").textContent=s?"Leave room":"Back",Vt("oTitle").textContent=s?t.phase==="done"?"Results":"Room":"Race friends",Vt("oCount").textContent=s?`${t.members.length} of 8`:"",!s)return;Vt("oCode").textContent=t.code;let o=Vt("oList"),a=this.net.pid,c=t.phase==="done",l=Pe.find(p=>p.id===t.level),h=t.phase==="race"||t.phase==="load",u=t.members.filter(p=>!c||!t.fins.some(y=>y.pid===p.pid));o.textContent="";let f=(p,y,g)=>{let m=Tn("div","pl"+(p.pid===a?" me":"")+(p.away?" off":"")),x=Tn("i");x.style.background=Dc[p.slot],m.append(Tn("b","",y),x,Tn("span","",p.name),Tn("small","",p.away?"reconnecting":p.pid===t.host?"host":""),Tn("em","n",g?this.c.fmt(g.t):""),Tn("em","n sty",g?`${this.c.num(g.style)} style`:""),Tn("em","dnf",!g&&c?p.ran?"did not finish":"next race":""),Tn("em","w",p.wins?`${p.wins} won`:"")),o.append(m)};c&&t.fins.forEach((p,y)=>{let g=t.members.find(m=>m.pid===p.pid);f(g||{...p,wins:0},String(y+1),p)});for(let p of u)f(p,c?"-":"");Vt("oLevel").textContent=l.name,Vt("oVia").textContent=l.via,Vt("oPrev").hidden=Vt("oFwd").hidden=!n||h,Vt("oStart").hidden=!n||h,Vt("oStart").textContent=c?"Again":"Start",Vt("oNext").hidden=!n||!c,Vt("oWatch").hidden=!h;let d=t.members.find(p=>p.pid===t.host)?.name||"";Vt("oWait").textContent=h?"A race is on. You are in the next one.":n?t.members.length<2?"Send your friends the link, or tell them the code.":"":`${d} picks the route and starts.`}};var kt=i=>document.getElementById(i),cn=(i=0,t=0,e=0)=>new C(i,t,e),lf=cn(0,1,0),SI=cn(0,-1,0),si=(i,t,e)=>Math.max(t,Math.min(e,i)),er=(i,t)=>i+Math.random()*(t-i),Kt=ws.d,Zo=i=>{let t=Math.floor(i*100+1e-6);return`${Math.floor(t/6e3)}:${String(Math.floor(t/100)%60).padStart(2,"0")},${String(t%100).padStart(2,"0")}`},Vi=i=>String(Math.round(i)).replace(/\B(?=(\d{3})+$)/g,"."),qt=new eu(kt("view")),De=new nc(qt.scene,qt.cam),xe=new Pu,Se="load",Wy="home",ft=null,Ne=null,Hi=null,$o=0,mi=0,Xy=performance.now();var df=0,zi=0,Sn=0,cf=0,Nm=5,Ym=[],qy=0,Im=0,Nc=99,Um=9,tx=1,ex=!1,Fm=cn(),Om=cn(),ii=cn(),Fc=cn(),Ur=cn(),of=cn(),Bm=cn(),Uc=cn(),Ae=cn(),En=cn(),Yy=cn(),Jn=cn(),me=new bo(qt.scene,{cue(i,t,e){Se==="home"||Se==="board"||Se==="settings"||xe.play(i,t*(nx[i]||1),1,0,"emote")},puff(i,t){De.cig(i,t)},confetti(i){De.confetti(i)},end(){Se==="fly"&&ft?.landed&&!ft.composed&&(ft.composed=!0,ft.award("COMPOSED",50))},stop(){xe.cut("emote")}}),nx={clap:3,sip:2.4,snore:2.2,lighter:1.8,guitar:1.6,thud:.7,crash:.7,exhale:1.4},cs=E_();qt.scene.add(cs);var as=new Ge(new Os(1,8),new wn({color:"#0a0f08",transparent:!0,opacity:.4,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));qt.scene.add(as);var un=new Iu(kt("view"),{key(i){if(xe.unlock(),Se==="fly"){if(Qe.key(i))return;if(i==="KeyR")Oc();else if(i==="Escape"||i==="KeyP")Fr(!0);else if(i==="KeyE")ff(Kt.emote);else if(/^Digit[1-7]$/.test(i)){let t=Ts.filter(e=>Kt.emotes.includes(e.id))[+i[5]-1];t&&ff(t.id)}return}if(Se==="pause"&&(i==="Escape"||i==="KeyP")&&performance.now()-ix>250)return Nr("resume");if((Se==="pause"||Se==="result")&&i==="KeyR")return Nr("restart");if(Se==="result"&&i==="Escape")return Nr("board");if(i==="Escape"&&["board","shop","settings"].includes(Se)||i==="Escape"&&Se==="room"&&!Qe.net.R)return Nr(Se==="settings"?"back":"home");if(i==="ArrowDown"||i==="ArrowUp"||i==="ArrowLeft"||i==="ArrowRight"){let t=[...kt(Se)?.querySelectorAll("button:not(:disabled),input,a")||[]].filter(n=>n.offsetParent);if(!t.length||document.activeElement?.type==="range"&&/Left|Right/.test(i))return;let e=t.indexOf(document.activeElement);t[(e+(/Down|Right/.test(i)?1:-1)+t.length)%t.length].focus()}},tap(){xe.unlock(),kt("wheel").classList.remove("on")},device(){document.body.classList.toggle("touch",un.touch),jm()}}),ix=0,$y=0,Qe=new rf({gfx:qt,fx:De,snd:xe,missile:me,input:un,save:ws,D:Kt,GAIN:nx,fmt:Zo,num:Vi,msg:Jo,show:ls,menu:Km,go:Nr,rp:ii,pan:i=>fx(i),full:ox,prefetch(i){$m(i).catch(()=>{})},resume(){Fr(!1)},pause(){Fr(!0)},shake(i){Sn=Math.max(Sn,i)},async load(i,t){await pf(i,Pe.find(e=>e.id===i).name),ft=new ac(Ne.world,t(Ne)),Oc(!0)},get sim(){return ft},get level(){return Ne},get screen(){return Se},get acc(){return $o}});document.body.classList.toggle("touch",un.touch);addEventListener("pointerdown",()=>xe.unlock(),!0);document.addEventListener("visibilitychange",()=>{document.hidden?(Se==="fly"&&Fr(!0),xe.suspend(!0)):xe.suspend(!1)});var Wo=new Map;async function $m(i){if(Wo.has(i))return Wo.get(i);let t=()=>fetch(`assets/levels/${i}.bin`),e=await t().catch(()=>new Promise(o=>setTimeout(o,900)).then(t));if(!e.ok)throw new Error("level "+e.status);let{meta:n,geos:s}=_y(await new Response(e.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),r={id:i,meta:n,geo:s.solid,world:new Ru(s.solid)};if(Wo.set(i,r),Wo.size>3){for(let o of Wo.keys())if(o!==i&&o!=="green-halt"&&o!==Ne?.id){Wo.delete(o);break}}return r}var WE=()=>new Promise(i=>{let t=setTimeout(i,120);requestAnimationFrame(()=>{clearTimeout(t),setTimeout(i)})});async function pf(i,t){let e=++$y;if(Ne?.id!==i){ls("load"),kt("lName").textContent=t,kt("lErr").textContent="",await WE();let n;try{n=await $m(i)}catch(o){throw kt("lErr").textContent="Could not load this route. Check the connection and reload the page.",o}if(e!==$y)throw new Error("stale");Ne=n,qt.setLevel(Ne.meta,Ne.geo);let s=Ne.meta.target;cs.position.set(...s.p),cs.rotation.y=s.yaw||0;let r=Ne.world.ray(Ae.set(s.p[0],s.p[1]+3,s.p[2]),En.set(0,-1,0),14);r&&(cs.position.y=r.point.y+1.28)}De.clear(),cs.wreck(!1),Hi=Pe.find(n=>n.id===i)}var hf=()=>!!document.fullscreenElement,sx=!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen),km=!1,rx=()=>document.documentElement.requestFullscreen({navigationUI:"hide"}).catch(()=>{});function ox(){un.touch&&sx&&!hf()&&!km&&rx()}function XE(){hf()?(km=!0,document.exitFullscreen().catch(()=>{})):(km=!1,rx())}document.body.classList.toggle("nofull",!sx);document.addEventListener("fullscreenchange",()=>{document.querySelectorAll(".fs").forEach(i=>{i.textContent=hf()?"Exit full screen":"Full screen"}),!hf()&&Se==="fly"&&Fr(!0)});async function uf(i){let t=Pe.find(e=>e.id===i);ox(),await pf(i,t.name),ft=new ac(Ne.world,Ne.meta),Oc(),Kt.last=i,ws.write()}function Oc(i){if(Qe.on&&i!==!0)return Qe.reset();ft&&(ft.reset(),ft.reset(),me.stop(),De.clear(),cs.wreck(!1),Ym=[],$o=df=zi=0,Sn=0,tx=1,qm=!0,un.clear(),pi.pitch=pi.side=0,Nc=99,ax(),qo=0,kt("style").lastChild.textContent="0",kt("pops").textContent="",kt("split").textContent="",Jo(""),Zm=!0,jm(),ls("fly"))}var Zm=!0,qo=0,ax=()=>{Fm.copy(ft.pos),Om.copy(ft.nose),Bm.copy(ft.pos).addScaledVector(ft.nose,-1.6)};function Fr(i){i!==(Se==="pause")&&(i?(ix=performance.now(),un.clear(),kt("pName").textContent=Hi.name,ls("pause"),xe.hush()):(un.clear(),ls("fly")))}function ff(i){!ft||ft.state==="ready"||ft.state==="dead"||ft.state==="done"||ft.state==="watch"||me.play(i)}for(let i of document.querySelectorAll(".list button"))i.addEventListener("pointerenter",t=>{t.pointerType==="mouse"&&i.focus({preventScroll:!0})});function ls(i){Se=i,un.touch&&document.activeElement?.blur(),document.body.dataset.screen=i,un.active=i==="fly"&&!Qe.watching,i!=="fly"&&(kt("wheel").classList.remove("on"),xe.hush()),i!=="load"&&i!=="fly"&&!un.touch&&kt(i).querySelector(i==="shop"?".good.sel":i==="board"?".row.cur":"button")?.focus({preventScroll:!1})}var cx=i=>i<3+Math.max(Kt.open||0,Pe.filter(t=>Kt.best[t.id]).length),Jm=()=>Pe.find((i,t)=>cx(t)&&!Kt.best[i.id])||Pe.find(i=>i.id===Kt.last)||Pe[0];async function Km(i){ft=null,un.clear(),me.stop(),(document.body.dataset.menu!=="1"||Ne?.id!=="green-halt")&&await pf("green-halt","One Way Trip"),De.clear(),me.setSkin(Kt.skin),cf=0,zm=!0,Nm=er(3,5),ls(i)}var zm=!0;async function Nr(i){if(!Qe.go(i)){if(xe.unlock(),i!=="play"&&i!=="resume"&&i!=="restart"&&i!=="next"&&xe.play("click",.28),i==="full")return XE();if(i==="back"&&(i=Wy==="pause"?"pause":"home"),i==="settings"&&(Wy=Se),i==="play")return uf(Jm().id);if(i==="resume")return Fr(!1);if(i==="restart")return Oc();if(i==="next"){let t=Pe.indexOf(Hi);return uf(Pe[(t+1)%Pe.length].id)}if(i==="pause")return ls("pause");if(i==="board"&&qE(),i==="shop"&&(Ps=Ei==="skins"?Kt.skin:Kt.emote,mf()),i==="settings"&&ZE(),i==="home"&&lx(),ft&&i!=="settings")return Km(i);Se==="shop"&&(me.stop(),me.setSkin(Kt.skin)),ls(i)}}document.addEventListener("click",i=>{let t=i.target.closest("[data-go]");t&&Nr(t.dataset.go)});function lx(){kt("nextName").textContent=Jm().name}function qE(){let i=Pe.filter(n=>Kt.best[n.id]).length;kt("bCount").textContent=`${i} of ${Pe.length} delivered`;let t=kt("rows");t.textContent="";let e=Jm();Pe.forEach((n,s)=>{let r=document.createElement("button"),o=Kt.best[n.id],a=cx(s);r.className="row"+(n===e?" cur":""),r.disabled=!a,r.innerHTML=`<span class="no">${s+1}</span><span class="nm">${n.name}</span><span class="via">${a?n.via:`Opens after ${s-2} deliveries`.replace(" 1 deliveries"," 1 delivery")}</span><span class="n best">${o?Zo(o.t):a?"-:--,--":""}</span><span class="n sty">${o?Vi(o.style):""}</span><i class="medal m${o?tu(n,o.t):0}"></i>`,r.onclick=()=>uf(n.id),t.append(r),a&&YE(r.querySelector(".nm"),s)})}function YE(i,t){let e=i.textContent,n="ABCDEFGHIKLMNOPRSTUW",s=-t*.8,r=()=>{if(s+=1.4,s>=e.length||!i.isConnected){i.textContent=e;return}i.textContent=[...e].map((o,a)=>a<s||o===" "?o:n[Math.random()*n.length|0].toLowerCase()).join(""),setTimeout(r,28)};r()}var Ei="skins",Ps="standard";document.querySelectorAll(".tabs button").forEach(i=>{i.onclick=()=>{Ei=i.dataset.tab,Ps=Ei==="skins"?Kt.skin:Kt.emote,me.stop(),me.setSkin(Kt.skin),xe.play("click",.28),mf()}});function $E(i){let t=document.createElement("canvas"),e=document.createElement("canvas");e.width=128,e.height=192,i.paint(e.getContext("2d"),128,192),t.width=13,t.height=17;let n=t.getContext("2d");return n.imageSmoothingEnabled=!1,n.fillStyle=i.fin,n.fillRect(0,12,13,4),n.drawImage(e,74,0,44,192,3,4,7,13),n.fillStyle=i.nose,n.fillRect(3,2,7,3),n.fillRect(4,1,5,1),i.noseTip&&(n.fillStyle=i.noseTip),n.fillRect(5,0,3,1),t}function mf(){document.querySelectorAll(".tabs button").forEach(c=>c.classList.toggle("on",c.dataset.tab===Ei)),document.querySelectorAll(".scrap").forEach(c=>{c.textContent=`${Vi(Kt.scrap)} scrap`});let i=kt("goods"),t=Ei==="skins"?Mo:Ts,e=Kt[Ei],n=Ei==="skins"?Kt.skin:Kt.emote,s=i.scrollTop;i.textContent="";for(let c of t){let l=document.createElement("button"),h=e.includes(c.id);l.className=`good${h?" own":""}${c.id===Ps?" sel":""}`;let u=document.createElement("span");u.textContent=c.name;let f=document.createElement("em");if(f.textContent=c.id===n?"In use":h?"Owned":Vi(c.price),Ei==="skins")l.append($E(c),u,f);else{let d=document.createElement("span");d.textContent=h?Ts.filter(p=>Kt.emotes.includes(p.id)).indexOf(c)+1:"",d.style.color="var(--dim)",l.append(d,u,f)}l.onclick=()=>{Ps=c.id,mf(),i.querySelector(".sel")?.focus({preventScroll:!0}),hx()},i.append(l)}i.scrollTop=s;let r=t.find(c=>c.id===Ps)||t[0],o=e.includes(r.id),a=kt("gBuy");kt("gText").firstChild.textContent=r.name,kt("gText").lastChild.textContent=r.note,a.disabled=r.id===n||!o&&Kt.scrap<r.price,a.textContent=r.id===n?"In use":o?"Use":Kt.scrap<r.price?`${Vi(r.price-Kt.scrap)} short`:`Buy, ${Vi(r.price)}`}function hx(){Ei==="skins"?(me.stop(),me.setSkin(Ps),De.puff(Ae.copy(kn.p).setY(kn.p.y-1.4),7,3,.8,1)):me.play(Ps)}kt("gBuy").onclick=()=>{let i=Ei==="skins"?tp(Ps):ep(Ps),t=Kt[Ei];if(!t.includes(i.id)){if(Kt.scrap<i.price)return;Kt.scrap-=i.price,t.push(i.id)}Ei==="skins"?Kt.skin=i.id:Kt.emote=i.id,ws.write(),xe.play("click",.4,.8),mf(),hx()};function Vm(){let i=Kt.set;xe.volume(i.vol/100),un.plane=i.plane;let t=i.sharp?900:372;qt.lines!==t&&(qt.lines=t,qt.resize())}function ZE(){let i=Kt.set;for(let[t,e,n]of[["sVol","vol",""]]){let s=kt(t);s.value=i[e],s.nextElementSibling.textContent=i[e]+n,s.oninput=()=>{i[e]=+s.value,s.nextElementSibling.textContent=i[e]+n,Vm(),ws.write()}}document.querySelectorAll(".tg").forEach(t=>{let e=t.dataset.set,n=()=>{t.lastChild.textContent=i[e]?"On":"Off",t.lastChild.className=i[e]?"":"off"};n(),t.onclick=()=>{i[e]=!i[e],n(),Vm(),ws.write(),Zy(),xe.play("click",.28)}}),Zy()}function Zy(){let i=Kt.set.plane;kt("keys").innerHTML=(un.touch?[["Left thumb",`turns the nose, pull ${i?"down":"up"} to raise it`],["Go","burns: tap it"],["Emote","hold for the list"],["Restart","at once"]]:[["Left, right","turn the nose, A and D too"],[i?"Down":"Up",`nose up, ${i?"S":"W"} too`],[i?"Up":"Down",`nose down, ${i?"W":"S"} too`],["Space","burn: tap it"],["E, or 1 to 7","emote"],["R","restart at once"],["Esc","pause"]]).map(t=>`<span><b>${t[0]}</b> ${t[1]}</span>`).join("")}kt("cPause").onclick=()=>Fr(!0);kt("cRestart").onclick=()=>Oc();var ux=0,Hm=!1;kt("cEmote").onpointerdown=()=>{Hm=!1,ux=setTimeout(()=>{Hm=!0;let i=kt("wheel");i.textContent="";for(let t of Ts.filter(e=>Kt.emotes.includes(e.id))){let e=document.createElement("button");e.textContent=t.name,e.onclick=()=>{i.classList.remove("on"),Kt.emote=t.id,ws.write(),ff(t.id)},i.append(e)}i.classList.add("on")},320)};kt("cEmote").onclick=()=>{clearTimeout(ux),Hm||(kt("wheel").classList.remove("on"),ff(Kt.emote))};function jm(){let i=Kt.set.plane?"down":"up";kt("hint").innerHTML=Zm?Qe.on?Qe.hint(un.touch):(un.touch?`<span><b>Go</b> burns: tap it</span><br><span>Left thumb turns the nose, pull ${i} to raise it</span><br>`:`<span><b>Space</b> burns: tap it</span><span><b>Arrows</b> turn the nose, <b>${i}</b> raises it</span><br>`)+"<span>The ring shows where you drift. Point away from it and burn to turn or stop</span><br><span>Hit the tank at the end</span>"+(un.touch?"":"<span><b>E</b> emote</span><span><b>R</b> restart</span>"):""}var Gm=0;function Jo(i,t=0,e=""){let n=kt("msg");n.textContent!==i&&(n.textContent=i),n.className="px "+e,Gm=t}var Jy={wall:"SIGNAL LOST",water:"SUNK",mover:"MIND THE GAP",airspace:"OFF THE MAP"},fx=i=>Ae.copy(i).sub(qt.cam.position).normalize().dot(Ur)*.7;function Lm(i){switch(i.type){case"launch":De.launch(Ae.copy(ft.pos).setY(ft.pos.y-1.2)),xe.play("launch",.7),Sn=.35,Zm=!1,jm();break;case"burn":Um>.35&&xe.play("ignite",.4,er(.95,1.06));break;case"takeoff":me.stop(),ft.time>.2&&De.puff(Ae.copy(ft.pos).setY(ft.pos.y-1.4),16,9,1.6);break;case"land":De.puff(Ae.copy(ft.pos).setY(ft.pos.y-1.4),16,9,1.7),xe.play("land",si(.35+i.hard/18,.35,1),er(.94,1.05)),Sn=Math.max(Sn,i.hard/40);break;case"bump":i.vn>2&&(xe.play("bump"+(1+Math.random()*3|0),si(i.vn/16,.12,.85),er(.88,1.1)),De.bump(Ae.copy(ft.pos).addScaledVector(i.n,-.5),i.n),Sn=Math.max(Sn,i.vn/34));break;case"crash":me.stop(),Jn.copy(ft.pos),De.boom(ft.pos,!1,ft.pos.y-6),xe.play(i.reason==="water"?"splash":"crash",.75,er(.94,1.05)),Sn=1,df=0,Jo(Jy[i.reason]||Jy.wall,9);break;case"respawn":Jo(""),ax(),pi.pitch=0;break;case"checkpoint":{Ym[i.i]=ft.time;let t=Kt.best[Hi.id]?.splits?.[i.i],e=kt("split");if(t){let n=ft.time-t;e.textContent=`${n<0?"-":"+"}${Math.abs(n).toFixed(2).replace(".",",")}`,e.className="px "+(n<0?"good":"bad"),Wm=1.6}break}case"style":JE(i);break;case"win":KE();break}}var Wm=0;function JE(i){let t=document.createElement("div");t.className="pp",t.textContent=`+${Vi(i.pts)}`;let e=document.createElement("small");e.textContent=i.name,t.append(e);let n=kt("pops");for(n.append(t);n.children.length>4;)n.firstChild.remove();if(setTimeout(()=>t.remove(),1500),i.pts>=60){let s=kt("style");s.classList.remove("pop"),s.offsetWidth,s.classList.add("pop")}}var dx=null;function KE(){if(Jn.copy(cs.position),cs.wreck(!0),me.stop(),De.boom(Jn,!0,cs.position.y-1.2),xe.play("boom",1),xe.hush(),Sn=1.6,zi=0,Qe.on)return Qe.finish();let i=Math.floor(ft.time*100)/100,t=Kt.best[Hi.id],e=tu(Hi,i),n=t?tu(Hi,t.t):0,s=40+Math.round(ft.style/20)+(t?0:100)+Math.max(0,e-n)*50;Kt.scrap+=s,Kt.runs++,dx={t:i,md:e,got:s,old:t,style:ft.style,log:{...ft.log}};let r={...t||{t:1e9,style:0}};i<r.t&&(r.t=i,r.splits=Ym.slice()),r.style=Math.max(r.style,ft.style),Kt.best[Hi.id]=r,ws.write()}function jE(){let i=dx,t=Pe.indexOf(Hi),e=Zd(Hi);kt("rNo").textContent=`No. ${String(t+1).padStart(2,"0")}`,kt("rName").textContent=Hi.name,kt("rTime").textContent=Zo(i.t),kt("rStyle").textContent=Vi(i.style);let n=(s,r,o,a)=>{s.textContent=i.old?a?`Best yet, was ${o}`:`Best ${o}`:"First delivery",s.className=a&&i.old?"new":""};n(kt("rBest"),i.t,i.old&&Zo(i.old.t),i.old&&i.t<i.old.t),n(kt("rBestS"),i.style,i.old&&Vi(i.old.style),i.old&&i.style>i.old.style),i.old||(kt("rBestS").textContent=""),kt("rLog").innerHTML=Object.entries(i.log).sort((s,r)=>r[1]-s[1]).slice(0,6).map(([s,r])=>`<li><span>${s[0]+s.slice(1).toLowerCase()}</span><span>${Vi(r)}</span></li>`).join(""),kt("rMedal").firstChild.className="m"+i.md,kt("rMedal").lastChild.textContent=["No medal","Bronze","Silver","Gold"][i.md],kt("rNext").textContent=i.md<3?`${["Bronze","Silver","Gold"][i.md]} at ${Zo(e[2-i.md])}`:"",kt("rScrap").textContent=`+${i.got} scrap`,kt("aNext").textContent=t<Pe.length-1?"Next":"First route",un.clear(),ls("result")}var kn={p:cn(),yaw:0};function px(i){let t=i.menu||{},e=t.p?t:{p:To(i.route,300).p,yaw:0};kn.p.set(...e.p),kn.yaw=e.yaw;let n=Ne.world.ray(Ae.copy(kn.p).setY(kn.p.y+1),En.set(0,-1,0),200);n&&(kn.p.y=n.point.y+We.stand)}var pi={pitch:0,side:0,d:9};function QE(i){let t=qt.cam,e=ft.vel,n=e.length(),s=Math.hypot(e.x,e.z),r=m=>1-Math.exp(-i*m),o=un.look;Ur.set(Math.cos(ft.view),0,-Math.sin(ft.view));let a=si(Math.atan2(e.y,Math.max(s,9))*Math.min(1,n/18)*.6,-.95,.65);if(pi.pitch+=(a-.1-pi.pitch)*r(3.2),pi.side+=(Fc.dot(Ur)*.17-pi.side)*r(4),(o.idle+=i)>.5){let m=r(3);o.x-=o.x*m,o.y-=o.y*m}let c=ft.view-pi.side-o.x,l=si(pi.pitch+o.y,-1.3,1.1),h=Math.cos(l);Uc.set(-Math.sin(c)*h,Math.sin(l),-Math.cos(c)*h);let u=innerHeight>innerWidth,f=u?3:2.5;Ae.copy(ii).y+=f;let d=Ne.world.ray(ii,lf,f+.5);d&&(Ae.y=ii.y+Math.max(.2,d.distance-.5));let p=(u?11:9.5)+Math.min(5,n*.03),y=Ne.world.ray(Ae,En.copy(Uc).negate(),p+.6);y&&(p=Math.max(1.4,y.distance-.6)),pi.d+=(p-pi.d)*r(p<pi.d?26:4),t.position.copy(Ae).addScaledVector(Uc,-pi.d);let g=Ne.world.closest(t.position,.45);g&&t.position.add(En.copy(t.position).sub(g.point).normalize().multiplyScalar(.45-g.distance)),t.up.copy(lf),t.lookAt(Ae.copy(t.position).add(Uc)),t.fov=qt.baseFov+si((n-25)/70,0,1)*11,sw(u?.12:.04),Xm(i)}var mx=13,Kn=new ur(new Di(1,1),new wn({fog:!1,depthTest:!1,transparent:!0,opacity:.85}),mx+1);Kn.renderOrder=20;Kn.frustumCulled=!1;Kn.count=0;var Ti=new Ge(new Ua(.72,1,20),new wn({color:"#ffe21a",fog:!1,depthTest:!1,transparent:!0}));Ti.renderOrder=21;Ti.visible=!1;qt.scene.add(Kn,Ti);var Ky=new Ht,jy=cn(),tw=new Jt("#ffffff"),ew=new Jt("#ff4a2a"),nw=new Jt("#9dff5a");function iw(){if(Kn.count=0,Ti.visible=!1,!ft||ft.landed||ft.state!=="fly"||Se!=="fly")return;let i=Ae.copy(ii),t=En.copy(ft.vel),e=qt.cam.quaternion,n=qt.cam.position,s=1/11,r=t.length(),o=0,a=2.6;if(!(r<2)){Ti.visible=r>5,Ti.position.copy(i).addScaledVector(t,45/r),Ti.quaternion.copy(e),Ti.scale.setScalar(n.distanceTo(Ti.position)*.019),Ti.material.opacity=si((r-5)/10,0,1);for(let c=0;c<mx;c++){t.multiplyScalar(1-We.drag*t.length()*s),t.y-=We.gravity*s;let l=t.length()*s,h=Ne.world.ray(i,Yy.copy(t).normalize(),l+.5);if(h){let u=h.normal.y>.7&&h.mat!==5&&-t.dot(h.normal)<We.land;Kn.setMatrixAt(o,Ky.compose(Yy.copy(h.point).addScaledVector(h.normal,.2),e,jy.setScalar(si(n.distanceTo(h.point)*.035,.5,5)))),Kn.setColorAt(o++,u?nw:ew);break}i.addScaledVector(t,s),!((a-=l)>0)&&(Kn.setMatrixAt(o,Ky.compose(i,e,jy.setScalar(n.distanceTo(i)*(.013-c*4e-4)))),Kn.setColorAt(o++,tw))}Kn.count=o,Kn.instanceMatrix.needsUpdate=!0,Kn.instanceColor&&(Kn.instanceColor.needsUpdate=!0)}}function sw(i){let t=innerWidth,e=innerHeight;qt.cam.setViewOffset(t,e,0,Math.round(e*i),t,e)}function Xm(i){if(Sn=Math.max(0,Sn-i*(1.6+Sn)),!Kt.set.shake||Sn<=0)return;let t=Sn*Sn*.35+Sn*.06,e=mi*40;qt.cam.position.x+=Math.sin(e*1.3)*t,qt.cam.position.y+=Math.sin(e*1.7+2)*t,qt.cam.rotateZ(Math.sin(e)*t*.05)}var bi={p:cn(),l:cn(),P:cn(),L:cn()};function rw(i){qt.cam.view&&qt.cam.clearViewOffset();let t=qt.cam,e=kn.yaw,n=Ae.set(-Math.sin(e),0,-Math.cos(e)),s=Ur.set(Math.cos(e),0,-Math.sin(e)),r=innerHeight>innerWidth,o=Se==="shop",a=Math.sin(mi*.11),c=o?r?11.5:6.8:r?11:8.5;bi.P.copy(kn.p).addScaledVector(n,-c).addScaledVector(s,o?.3:a*1.3).add(En.set(0,(o?.7:1.5)+Math.sin(mi*.17)*.2,0)),bi.L.copy(kn.p).addScaledVector(s,r?o?0:-.8:o?innerHeight<481?-3:-2:-3.1).add(En.set(0,r?o?-3.1:1.1:o?.35:1.4,0));let l=zm?1:1-Math.exp(-i*5);zm=!1,bi.p.lerp(bi.P,l),bi.l.lerp(bi.L,l),t.position.copy(bi.p);let h=Ne.world.ray(Ae.copy(t.position).setY(t.position.y+6),En.set(0,-1,0),8);h&&h.distance<6.8&&(t.position.y+=6.8-h.distance),t.lookAt(bi.l),t.fov=qt.baseFov*.8,t.updateProjectionMatrix()}function ow(i){let t=ft.vel.length(),e=ft.thrusting&&ft.state==="fly",n=si((t-8)/85,0,1);xe.loop("engine",e?.5:0,.96+n*.14,e?9e3:900,e?.012:.035),xe.loop("rumble",e?.42:0,.95+n*.1,18e3,e?.02:.06);let s=ft.near<6?1-ft.near/6:0;xe.loop("wind",ft.landed?.05:Math.pow(n,1.5)*(.75+s*.5)+.02,.72+n*.6,700+n*9e3+s*4e3,.09),xe.loop("scrape",ft.contact>0&&t>8?.4:0,.8+n*.5,9e3,.03);let r=0;for(let o of Ne.meta.movers||[])if(o.type==="train")for(let a of xr(o,ft.time))r=Math.max(r,1-Math.hypot(a.c[0]-ii.x,a.c[1]-ii.y,a.c[2]-ii.z)/95);if(xe.loop("train",r>0?r*r*.8:0,1,1200+r*12e3,.1),Nc>6&&ft.near<4.5&&t>32?(xe.play("whoosh",si((t-20)/70,.2,.75),er(.9,1.2),ft.nearPoint?fx(ft.nearPoint):0),Nc=ft.near):ft.near>8?Nc=99:ft.near<4.5&&(Nc=ft.near),(qy-=i)<0){qy=.15;let o=0;for(let a of[[0,1,0],[1,.3,0],[-1,.3,0],[0,.3,1],[0,.3,-1]]){let c=Ne.world.ray(ii,Ae.set(...a).normalize(),26);c&&(o+=(a[1]===1?2:1)*(1-c.distance/40))}Im+=(si((o-1.6)/3,0,1)-Im)*.4,xe.room(Im*.7)}}function gx(i){if(mi+=i,ft&&Se!=="load"){let t=(Se==="fly"||Qe.on)&&!ex;if(t){let n=Qe.on&&Se!=="fly"?{}:Yo?Yo():un.read();for(!Yo&&!Qe.on&&(n.go?qm&&(n.go=!1):qm=!1,ft.state==="ready"&&n.go&&ft.launch()),$o+=Qe.on?Qe.clock(i):Math.min(i,.1)*tx;$o>=Je;){$o-=Je,Fm.copy(ft.pos),Om.copy(ft.nose),ft.step(n),Yo&&Object.assign(n,Yo());for(let s of ft.ev.splice(0))Lm(s);Um=ft.thrusting?0:Um+Je}for(let s of ft.ev.splice(0))Lm(s);if(ft.state==="dead"&&(df+=i)>.75&&(ft.respawn(),ft.ev.splice(0).forEach(Lm)),ft.state==="done"){let s=zi;zi+=i,cs.toss(i);for(let[r,o,a]of[[.16,1.6,1],[.38,-1.8,.4],[.7,.4,1.8]])s<r&&zi>=r&&(De.boom(Ae.copy(Jn).add(En.set(o,a,o)),r<.2,Jn.y-1.2),Sn=Math.max(Sn,.8));zi>2.1&&(Qe.on?Qe.watch():jE())}}else Se==="result"&&(zi+=i);let e=si($o/Je,0,1);ii.lerpVectors(Fm,ft.pos,e),Fc.lerpVectors(Om,ft.nose,e).normalize(),Qe.on&&Qe.frame(i,mi),(Qe.on||Se!=="pause"&&Se!=="settings")&&(qt.updateMovers(ft.time),aw(i)),cw(i),t&&ow(i),(ft.state==="done"||ft.state==="watch")&&xe.hush()}else if(Se!=="load"){cf+=i,Ur.set(Math.cos(kn.yaw),0,-Math.sin(kn.yaw)),me.root.visible=!0,Kn.count=0,Ti.visible=!1,me.finMat.emissiveIntensity=0,me.update(i,kn.p,lf,Ur,mi),!me.emote&&Se!=="shop"&&cf>Nm&&(me.play(Math.random()<.6?"smoke":Kt.emotes[Math.random()*Kt.emotes.length|0]),Nm=cf+er(13,19)),rw(i),_x(kn.p);let t=me.glowK;qt.flame.intensity=t*6,qt.flame.position.copy(kn.p).add(Ae.set(0,.6,0)).addScaledVector(qt.cam.getWorldDirection(En),-1),De.tips(me.tips(),!1),qt.updateMovers(mi),De.update(i)}}var qm=!1,Yo=null;function aw(i){let t=ft,e=t.state==="fly"||t.state==="ready";if(me.root.visible=e,Kn.count=0,Ti.visible=!1,t.state==="watch"){as.visible=!1,qt.flame.intensity=0,Qe.follow(i),De.tips(me.tips(),!1),De.update(i);return}if(t.state==="done"){let r=qt.cam,o=zi*.16+t.view+.4,a=15+Math.min(zi,1.5)*5;bi.P.copy(Jn).add(Ae.set(Math.sin(o)*a,6.5,Math.cos(o)*a)),En.copy(bi.P).sub(Jn).normalize();let c=Ne.world.ray(Ae.copy(Jn).setY(Jn.y+2.5),En,a);c&&bi.P.copy(c.point).addScaledVector(En,-1),r.position.lerp(bi.P,1-Math.exp(-i*2.2)),r.lookAt(Ae.copy(Jn).setY(Jn.y+(innerHeight>innerWidth?-4:-1.5))),Xm(i),qt.flame.intensity=Math.max(150+Math.sin(mi*23)*25+Math.sin(mi*37)*20,900*(1-zi*2)),zi>.4&&De.burn(Jn,i),qt.flame.position.copy(Jn).setY(Jn.y+3),as.visible=!1,De.tips(me.tips(),!1),De.update(i);return}if(t.state==="dead"){Xm(i),as.visible=!1,qt.flame.position.copy(Jn),qt.flame.intensity=Math.max(0,400*(1-df*3)),De.tips(me.tips(),!1),De.update(i);return}QE(i),iw(),me.update(i,ii,Fc,Ur,mi),me.root.updateMatrixWorld(),me.tail(of);let n=t.thrusting;n&&De.exhaust(Bm,of,Fc,t.vel,me.skin.flame||"fire",i),Bm.copy(of),t.burn&&n&&De.scorch(t.burn);let s=me.finMat;s.emissiveIntensity+=((n?1:0)-s.emissiveIntensity)*(1-Math.exp(-i*20)),qt.flame.position.copy(of),qt.flame.intensity=n?46*er(.8,1.15):0,me.glowK&&!n&&(qt.flame.intensity=me.glowK*6,qt.flame.position.copy(ii).add(Ae.set(0,.6,0)).addScaledVector(Uc,-1)),De.tips(me.tips(),!t.landed&&t.vel.length()>45),_x(ii),De.update(i)}function _x(i){let t=En.copy(qt.u.uSun.value).negate(),e=Ne.world.ray(i,t,70);if(as.visible=!!e,!e)return;as.position.copy(e.point).addScaledVector(e.normal,.06),Ae.copy(e.point).add(e.normal),as.up.copy(lf),as.lookAt(Ae);let n=1-e.distance/70;as.scale.set(.65,ft?.9:1.3,1),as.material.opacity=.42*n}var Xo=cn(),af=cn(),Dm=0,Qy=0;function cw(i){if(Se!=="fly")return;let t=ft;Qe.on&&Qe.tags(),kt("time").textContent=Zo(t.time),qo!==t.style&&(qo=Math.min(t.style,qo+Math.max(1,Math.ceil((t.style-qo)*Math.min(1,i*14)))),kt("style").lastChild.textContent=Vi(qo)),kt("speed").firstChild.textContent=Math.round(t.vel.length()),Wm>0&&(Wm-=i)<=0&&(kt("split").textContent=""),t.warn>.1&&t.state==="fly"?Jo(`TURN BACK ${Math.max(0,We.outside-t.warn).toFixed(1).replace(".",",")}`,.1,"warn"):Gm>0&&(Gm-=i)<=0&&Jo("");let e=kt("mark"),n=Ne.meta.route,s=n.at(-1).s;if(!Kt.set.guide||t.state!=="fly"){e.style.display="none";return}if((Qy-=i)<0){Qy=.12;let f=Math.min(s,t.progS+26);for(let d=f,p=0;d<Math.min(s,t.progS+320)&&p<2;d+=11){Ae.set(...To(n,d).p).sub(t.pos);let y=Ae.length();Ne.world.ray(t.pos,Ae.divideScalar(y||1),y)?p++:(p=0,f=d)}Dm=f>s-14?s:f}let r=Dm>=s,o=r?t.target:Ae.set(...To(n,Dm).p);af.distanceToSquared(o)>25600&&af.copy(o);let a=af.lerp(o,1-Math.exp(-i*9)).distanceTo(t.pos);Xo.copy(af),qt.cam.updateMatrixWorld(),Xo.applyMatrix4(qt.cam.matrixWorldInverse);let c=Xo.z>0;Xo.applyMatrix4(qt.cam.projectionMatrix);let l=Xo.x,h=Xo.y;if(c){l=-l,h=-h;let f=Math.max(Math.abs(l),Math.abs(h),.001);l/=f,h/=f}l=si(l,-.9,.9),h=si(h,un.touch?-.15:-.78,innerHeight<480?.4:.6),En.copy(ii).addScaledVector(Fc,1.6).project(qt.cam);let u=En.y+.16;h<u&&h>En.y-.9&&(h+=(u-h)*si(2-Math.abs(l-En.x)/.09,0,1)),e.style.display=r&&a<24?"none":"block",e.className=r?"tgt":"",e.style.transform=`translate(${Math.round((l+1)/2*innerWidth)}px,${Math.round((1-h)/2*innerHeight)}px)`,e.lastChild.textContent=`${Math.round(r?a:s-t.progS)} m`}function yx(i){requestAnimationFrame(yx);let t=Math.min(.1,(i-Xy)/1e3);Xy=i,!xx&&(gx(t),Ne&&qt.render(mi))}var xx=!1;Vm();xe.preload();(async()=>{let i=await $m("green-halt");Ne=null,await pf("green-halt","One Way Trip"),px(i.meta),me.setSkin(Kt.skin),lx();let t=new URLSearchParams(location.search).get("room");t?Qe.open(t):ls("home")})().catch(i=>{console.error(i),kt("lErr").textContent||(kt("lErr").textContent=window.DecompressionStream?"Something went wrong while loading. Reload the page to try again.":"This browser is too old for the game. Please update it.")});requestAnimationFrame(yx);window.owt={race:Qe,get s(){return{sim:ft,screen:Se,level:Ne,D:Kt}},play:uf,go:Nr,menu:Km,gfx:qt,missile:me,fx:De,spot:kn,setSpot:px,input:un,snd:xe,step(i){gx(i),qt.render(mi)},set manual(i){xx=i},set pilot(i){Yo=i},set frozen(i){ex=i},view(i,t){qt.cam.position.set(...i),qt.cam.lookAt(...t),qt.render(mi)}};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
