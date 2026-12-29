var Wx=Object.create;var Df=Object.defineProperty;var Xx=Object.getOwnPropertyDescriptor;var qx=Object.getOwnPropertyNames;var Yx=Object.getPrototypeOf,$x=Object.prototype.hasOwnProperty;var Zx=(i,t)=>()=>{try{return t||i((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}},Kc=(i,t)=>{for(var e in t)Df(i,e,{get:t[e],enumerable:!0})},Jx=(i,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of qx(t))!$x.call(i,s)&&s!==e&&Df(i,s,{get:()=>t[s],enumerable:!(n=Xx(t,s))||n.enumerable});return i};var C0=(i,t,e)=>(e=i!=null?Wx(Yx(i)):{},Jx(t||!i||!i.__esModule?Df(e,"default",{value:i,enumerable:!0}):e,i));var wm=Zx((hI,Em)=>{"use strict";var st={};st.generateIdentifier=function(){return Math.random().toString(36).substring(2,12)};st.localCName=st.generateIdentifier();st.splitLines=function(i){return i.trim().split(`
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
`};st.getDirection=function(i,t){let e=st.splitLines(i);for(let n=0;n<e.length;n++)switch(e[n]){case"a=sendrecv":case"a=sendonly":case"a=recvonly":case"a=inactive":return e[n].substring(2);default:}return t?st.getDirection(t):"sendrecv"};st.getKind=function(i){return st.splitLines(i)[0].split(" ")[0].substring(2)};st.isRejected=function(i){return i.split(" ",2)[1]==="0"};st.parseMLine=function(i){let e=st.splitLines(i)[0].substring(2).split(" ");return{kind:e[0],port:parseInt(e[1],10),protocol:e[2],fmt:e.slice(3).join(" ")}};st.parseOLine=function(i){let e=st.matchPrefix(i,"o=")[0].substring(2).split(" ");return{username:e[0],sessionId:e[1],sessionVersion:parseInt(e[2],10),netType:e[3],addressType:e[4],address:e[5]}};st.isValidSDP=function(i){if(typeof i!="string"||i.length===0)return!1;let t=st.splitLines(i);for(let e=0;e<t.length;e++)if(t[e].length<2||t[e].charAt(1)!=="=")return!1;return!0};typeof Em=="object"&&(Em.exports=st)});var fg=0,Sd=1,dg=2;var vr=1,pg=2,vo=3,Oi=0,Mn=1,kn=2,Sr=0,So=1,Md=2,bd=3,Td=4,mg=5;var Mr=100,gg=101,yg=102,_g=103,xg=104,vg=200,Sg=201,Mg=202,bg=203,Ed=204,wd=205,Tg=206,Eg=207,wg=208,Ag=209,Cg=210,Rg=211,Pg=212,Ig=213,Lg=214,Il=0,Ll=1,Dl=2,ao=3,Nl=4,Ul=5,Fl=6,Ol=7,Za=0,Dg=1,Ng=2,Ei=0,Ad=1,Cd=2,Rd=3,Pd=4,Id=5,Ld=6,Dd=7;var Nd=300,ws=301,qs=302,Ja=303,Ka=304,kl=1e3,Ki=1001,Bl=1002,Qe=1003,mh=1004;var Ud=1005;var qn=1006,Ug=1007;var br=1008;var ii=1009,Fd=1010,Od=1011,Mo=1012,gh=1013,ki=1014,pi=1015,Bi=1016,yh=1017,_h=1018,Tr=1020,kd=35902,Bd=35899,zd=1021,Vd=1022,zi=1023,Qi=1026,is=1027,xh=1028,vh=1029,Ys=1030,Sh=1031;var Mh=1033,ja=33776,Qa=33777,tc=33778,ec=33779,bh=35840,Th=35841,Eh=35842,wh=35843,Ah=36196,Ch=37492,Rh=37496,Ph=37488,Ih=37489,nc=37490,Lh=37491,Dh=37808,Nh=37809,Uh=37810,Fh=37811,Oh=37812,kh=37813,Bh=37814,zh=37815,Vh=37816,Hh=37817,Gh=37818,Wh=37819,Xh=37820,qh=37821,Yh=36492,$h=36494,Zh=36495,Jh=36283,Kh=36284,ic=36285,jh=36286;var pa=2300,zl=2301,Rl=2302,ld=2303,hd=2400,ud=2401,fd=2402;var Fg=3200;var sc=0,Og=1,As="",Wn="srgb",ma="srgb-linear",ga="linear",Ae="srgb";var Pl=7680;var kg=519,Bg=512,zg=513,Vg=514,Hd=515,Hg=516,Gg=517,Gd=518,Wd=519,Wg=35044,Qh=35048;var Xd="300 es",vi=2e3,co=2001;function Kx(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var jx={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(jx.Float16Array=Float16Array);function Qx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ya(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Xg(){let i=ya("canvas");return i.style.display="block",i}var R0={},lo=null;function qd(...i){let t="THREE."+i.shift();lo?lo("log",t,...i):console.log(t,...i)}function qg(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function qt(...i){i=qg(i);let t="THREE."+i.shift();if(lo)lo("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Xt(...i){i=qg(i);let t="THREE."+i.shift();if(lo)lo("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function ji(...i){let t=i.join(" ");t in R0||(R0[t]=!0,qt(...i))}function Yg(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var $g={[Il]:Il,[Dl]:Fl,[Nl]:Nl,[ao]:Ul,[Ll]:Ll,[Fl]:Dl,[Ol]:Ol,[Ul]:ao},ts=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Un=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Nf=Math.PI/180,Vl=180/Math.PI;function bo(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Un[i&255]+Un[i>>8&255]+Un[i>>16&255]+Un[i>>24&255]+"-"+Un[t&255]+Un[t>>8&255]+"-"+Un[t>>16&15|64]+Un[t>>24&255]+"-"+Un[e&63|128]+Un[e>>8&255]+"-"+Un[e>>16&255]+Un[e>>24&255]+Un[n&255]+Un[n>>8&255]+Un[n>>16&255]+Un[n>>24&255]).toLowerCase()}function Qt(i,t,e){return Math.max(t,Math.min(e,i))}function tv(i,t){return(i%t+t)%t}function Uf(i,t,e){return(1-e)*i+e*t}function tu(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Yd(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ev(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Yd(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function nv(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Yd(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var tt=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Qt(this.x,t.x,e.x),this.y=Qt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Qt(this.x,t,e),this.y=Qt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Qt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},hi=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],d=r[o+1],p=r[o+2],x=r[o+3];if(u!==x||c!==f||l!==d||h!==p){let m=c*f+l*d+h*p+u*x;m<0&&(f=-f,d=-d,p=-p,x=-x,m=-m);let g=1-a;if(m<.9995){let y=Math.acos(m),S=Math.sin(y);g=Math.sin(g*y)/S,a=Math.sin(a*y)/S,c=c*g+f*a,l=l*g+d*a,h=h*g+p*a,u=u*g+x*a}else{c=c*g+f*a,l=l*g+d*a,h=h*g+p*a,u=u*g+x*a;let y=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=y,l*=y,h*=y,u*=y}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+h*u+c*d-l*f,t[e+1]=c*p+h*f+l*u-a*d,t[e+2]=l*p+h*d+a*f-c*u,t[e+3]=h*p-a*u-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),f=c(n/2),d=c(s/2),p=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"YZX":this._x=f*h*u+l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u-f*d*p;break;case"XZY":this._x=f*h*u-l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u+f*d*p;break;default:qt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Qt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},R=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(P0.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(P0.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Qt(this.x,t.x,e.x),this.y=Qt(this.y,t.y,e.y),this.z=Qt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Qt(this.x,t,e),this.y=Qt(this.y,t,e),this.z=Qt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ff.copy(this).projectOnVector(t),this.sub(Ff)}reflect(t){return this.sub(Ff.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Qt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ff=new R,P0=new hi,jt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],x=s[0],m=s[3],g=s[6],y=s[1],S=s[4],v=s[7],M=s[2],T=s[5],_=s[8];return r[0]=o*x+a*y+c*M,r[3]=o*m+a*S+c*T,r[6]=o*g+a*v+c*_,r[1]=l*x+h*y+u*M,r[4]=l*m+h*S+u*T,r[7]=l*g+h*v+u*_,r[2]=f*x+d*y+p*M,r[5]=f*m+d*S+p*T,r[8]=f*g+d*v+p*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*o-a*l,f=a*c-h*r,d=l*r-o*c,p=e*u+n*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=u*x,t[1]=(s*l-h*n)*x,t[2]=(a*n-s*o)*x,t[3]=f*x,t[4]=(h*e-s*c)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(n*c-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return ji("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Of.makeScale(t,e)),this}rotate(t){return ji("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Of.makeRotation(-t)),this}translate(t,e){return ji("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Of.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Of=new jt,I0=new jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),L0=new jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function iv(){let i={enabled:!0,workingColorSpace:ma,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ae&&(s.r=vs(s.r),s.g=vs(s.g),s.b=vs(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ae&&(s.r=oo(s.r),s.g=oo(s.g),s.b=oo(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===As?ga:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ma]:{primaries:t,whitePoint:n,transfer:ga,toXYZ:I0,fromXYZ:L0,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Wn},outputColorSpaceConfig:{drawingBufferColorSpace:Wn}},[Wn]:{primaries:t,whitePoint:n,transfer:Ae,toXYZ:I0,fromXYZ:L0,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Wn}}}),i}var me=iv();function vs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function oo(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Wr,Hl=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Wr===void 0&&(Wr=ya("canvas")),Wr.width=t.width,Wr.height=t.height;let s=Wr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Wr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ya("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=vs(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(vs(e[n]/255)*255):e[n]=vs(e[n]);return{data:e,width:t.width,height:t.height}}else return qt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},sv=0,ho=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:sv++}),this.uuid=bo(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(kf(s[o].image)):r.push(kf(s[o]))}else r=kf(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function kf(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Hl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(qt("Texture: Unable to serialize Texture."),{})}var rv=0,Bf=new R,Yn=class i extends ts{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Ki,s=Ki,r=qn,o=br,a=zi,c=ii,l=i.DEFAULT_ANISOTROPY,h=As){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rv++}),this.uuid=bo(),this.name="",this.source=new ho(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new tt(0,0),this.repeat=new tt(1,1),this.center=new tt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new jt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Bf).x}get height(){return this.source.getSize(Bf).y}get depth(){return this.source.getSize(Bf).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){qt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){qt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Nd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case kl:t.x=t.x-Math.floor(t.x);break;case Ki:t.x=t.x<0?0:1;break;case Bl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case kl:t.y=t.y-Math.floor(t.y);break;case Ki:t.y=t.y<0?0:1;break;case Bl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Yn.DEFAULT_IMAGE=null;Yn.DEFAULT_MAPPING=Nd;Yn.DEFAULT_ANISOTROPY=1;var qe=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Qt(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],p=c[9],x=c[2],m=c[6],g=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+m)<.1&&Math.abs(l+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(l+1)/2,v=(d+1)/2,M=(g+1)/2,T=(h+f)/4,_=(u+x)/4,b=(p+m)/4;return S>v&&S>M?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=T/n,r=_/n):v>M?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=T/s,r=b/s):M<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(M),n=_/r,s=b/r),this.set(n,s,r,e),this}let y=Math.sqrt((m-p)*(m-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((l+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Qt(this.x,t.x,e.x),this.y=Qt(this.y,t.y,e.y),this.z=Qt(this.z,t.z,e.z),this.w=Qt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Qt(this.x,t,e),this.y=Qt(this.y,t,e),this.z=Qt(this.z,t,e),this.w=Qt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Gl=class extends ts{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:qn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new qe(0,0,t,e),this.scissorTest=!1,this.viewport=new qe(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Yn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:qn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],c=a.images?a.images[0]:a.image;c.width=t,c.height=e,c.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new ho(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ui=class extends Gl{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},_a=class extends Yn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=Ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Wl=class extends Yn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=Ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Ht=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,c,l,h,u,f,d,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,u,f,d,p,x,m)}set(t,e,n,s,r,o,a,c,l,h,u,f,d,p,x,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=h,g[10]=u,g[14]=f,g[3]=d,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Xr.setFromMatrixColumn(t,0).length(),r=1/Xr.setFromMatrixColumn(t,1).length(),o=1/Xr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*h,d=o*u,p=a*h,x=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=d+p*l,e[5]=f-x*l,e[9]=-a*c,e[2]=x-f*l,e[6]=p+d*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*h,d=c*u,p=l*h,x=l*u;e[0]=f+x*a,e[4]=p*a-d,e[8]=o*l,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=x+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*h,d=c*u,p=l*h,x=l*u;e[0]=f-x*a,e[4]=-o*u,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=x-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*h,d=o*u,p=a*h,x=a*u;e[0]=c*h,e[4]=p*l-d,e[8]=f*l+x,e[1]=c*u,e[5]=x*l+f,e[9]=d*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*l,p=a*c,x=a*l;e[0]=c*h,e[4]=x-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=d*u+p,e[10]=f-x*u}else if(t.order==="XZY"){let f=o*c,d=o*l,p=a*c,x=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+x,e[5]=o*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=a*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ov,t,av)}lookAt(t,e,n){let s=this.elements;return ci.subVectors(t,e),ci.lengthSq()===0&&(ci.z=1),ci.normalize(),Fs.crossVectors(n,ci),Fs.lengthSq()===0&&(Math.abs(n.z)===1?ci.x+=1e-4:ci.z+=1e-4,ci.normalize(),Fs.crossVectors(n,ci)),Fs.normalize(),jc.crossVectors(ci,Fs),s[0]=Fs.x,s[4]=jc.x,s[8]=ci.x,s[1]=Fs.y,s[5]=jc.y,s[9]=ci.y,s[2]=Fs.z,s[6]=jc.z,s[10]=ci.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],x=n[6],m=n[10],g=n[14],y=n[3],S=n[7],v=n[11],M=n[15],T=s[0],_=s[4],b=s[8],w=s[12],E=s[1],I=s[5],P=s[9],D=s[13],U=s[2],N=s[6],B=s[10],z=s[14],Z=s[3],W=s[7],q=s[11],ot=s[15];return r[0]=o*T+a*E+c*U+l*Z,r[4]=o*_+a*I+c*N+l*W,r[8]=o*b+a*P+c*B+l*q,r[12]=o*w+a*D+c*z+l*ot,r[1]=h*T+u*E+f*U+d*Z,r[5]=h*_+u*I+f*N+d*W,r[9]=h*b+u*P+f*B+d*q,r[13]=h*w+u*D+f*z+d*ot,r[2]=p*T+x*E+m*U+g*Z,r[6]=p*_+x*I+m*N+g*W,r[10]=p*b+x*P+m*B+g*q,r[14]=p*w+x*D+m*z+g*ot,r[3]=y*T+S*E+v*U+M*Z,r[7]=y*_+S*I+v*N+M*W,r[11]=y*b+S*P+v*B+M*q,r[15]=y*w+S*D+v*z+M*ot,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],x=t[7],m=t[11],g=t[15],y=c*d-l*f,S=a*d-l*u,v=a*f-c*u,M=o*d-l*h,T=o*f-c*h,_=o*u-a*h;return e*(x*y-m*S+g*v)-n*(p*y-m*M+g*T)+s*(p*S-x*M+g*_)-r*(p*v-x*T+m*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],h=t[10];return e*(o*h-a*l)-n*(r*h-a*c)+s*(r*l-o*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],x=t[13],m=t[14],g=t[15],y=e*a-n*o,S=e*c-s*o,v=e*l-r*o,M=n*c-s*a,T=n*l-r*a,_=s*l-r*c,b=h*x-u*p,w=h*m-f*p,E=h*g-d*p,I=u*m-f*x,P=u*g-d*x,D=f*g-d*m,U=y*D-S*P+v*I+M*E-T*w+_*b;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/U;return t[0]=(a*D-c*P+l*I)*N,t[1]=(s*P-n*D-r*I)*N,t[2]=(x*_-m*T+g*M)*N,t[3]=(f*T-u*_-d*M)*N,t[4]=(c*E-o*D-l*w)*N,t[5]=(e*D-s*E+r*w)*N,t[6]=(m*v-p*_-g*S)*N,t[7]=(h*_-f*v+d*S)*N,t[8]=(o*P-a*E+l*b)*N,t[9]=(n*E-e*P-r*b)*N,t[10]=(p*T-x*v+g*y)*N,t[11]=(u*v-h*T-d*y)*N,t[12]=(a*w-o*I-c*b)*N,t[13]=(e*I-n*w+s*b)*N,t[14]=(x*S-p*M-m*y)*N,t[15]=(h*M-u*S+f*y)*N,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,u=a+a,f=r*l,d=r*h,p=r*u,x=o*h,m=o*u,g=a*u,y=c*l,S=c*h,v=c*u,M=n.x,T=n.y,_=n.z;return s[0]=(1-(x+g))*M,s[1]=(d+v)*M,s[2]=(p-S)*M,s[3]=0,s[4]=(d-v)*T,s[5]=(1-(f+g))*T,s[6]=(m+y)*T,s[7]=0,s[8]=(p+S)*_,s[9]=(m-y)*_,s[10]=(1-(f+x))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=Xr.set(s[0],s[1],s[2]).length(),a=Xr.set(s[4],s[5],s[6]).length(),c=Xr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Li.copy(this);let l=1/o,h=1/a,u=1/c;return Li.elements[0]*=l,Li.elements[1]*=l,Li.elements[2]*=l,Li.elements[4]*=h,Li.elements[5]*=h,Li.elements[6]*=h,Li.elements[8]*=u,Li.elements[9]*=u,Li.elements[10]*=u,e.setFromRotationMatrix(Li),n.x=o,n.y=a,n.z=c,this}makePerspective(t,e,n,s,r,o,a=vi,c=!1){let l=this.elements,h=2*r/(e-t),u=2*r/(n-s),f=(e+t)/(e-t),d=(n+s)/(n-s),p,x;if(c)p=r/(o-r),x=o*r/(o-r);else if(a===vi)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===co)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=vi,c=!1){let l=this.elements,h=2/(e-t),u=2/(n-s),f=-(e+t)/(e-t),d=-(n+s)/(n-s),p,x;if(c)p=1/(o-r),x=o/(o-r);else if(a===vi)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===co)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Xr=new R,Li=new Ht,ov=new R(0,0,0),av=new R(1,1,1),Fs=new R,jc=new R,ci=new R,D0=new Ht,N0=new hi,Si=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(Qt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Qt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Qt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Qt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Qt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-Qt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:qt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return D0.makeRotationFromQuaternion(t),this.setFromRotationMatrix(D0,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return N0.setFromEuler(this),this.setFromQuaternion(N0,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Si.DEFAULT_ORDER="XYZ";var xa=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},cv=0,U0=new R,qr=new hi,ms=new Ht,Qc=new R,sa=new R,lv=new R,hv=new hi,F0=new R(1,0,0),O0=new R(0,1,0),k0=new R(0,0,1),B0={type:"added"},uv={type:"removed"},Yr={type:"childadded",child:null},zf={type:"childremoved",child:null},Vf=!0,Hf=!0,$n=class i extends ts{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cv++}),this.uuid=bo(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new R,e=new Si,n=new hi,s=new R(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ht},normalMatrix:{value:new jt}}),this.matrix=new Ht,this.matrixWorld=new Ht,this.matrixAutoUpdate=Vf,this.matrixWorldAutoUpdate=Hf,this.matrixWorldNeedsUpdate=!1,this.layers=new xa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return qr.setFromAxisAngle(t,e),this.quaternion.multiply(qr),this}rotateOnWorldAxis(t,e){return qr.setFromAxisAngle(t,e),this.quaternion.premultiply(qr),this}rotateX(t){return this.rotateOnAxis(F0,t)}rotateY(t){return this.rotateOnAxis(O0,t)}rotateZ(t){return this.rotateOnAxis(k0,t)}translateOnAxis(t,e){return U0.copy(t).applyQuaternion(this.quaternion),this.position.add(U0.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(F0,t)}translateY(t){return this.translateOnAxis(O0,t)}translateZ(t){return this.translateOnAxis(k0,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ms.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Qc.copy(t):Qc.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),sa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ms.lookAt(sa,Qc,this.up):ms.lookAt(Qc,sa,this.up),this.quaternion.setFromRotationMatrix(ms),s&&(ms.extractRotation(s.matrixWorld),qr.setFromRotationMatrix(ms),this.quaternion.premultiply(qr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Xt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(B0),Yr.child=t,this.dispatchEvent(Yr),Yr.child=null):Xt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(uv),zf.child=t,this.dispatchEvent(zf),zf.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ms.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ms.multiply(t.parent.matrixWorld)),t.applyMatrix4(ms),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(B0),Yr.child=t,this.dispatchEvent(Yr),Yr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(sa,t,lv),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(sa,hv,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ji('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Vf}static set DEFAULT_MATRIX_AUTO_UPDATE(t){ji('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Vf=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ji('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Hf}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){ji('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Hf=t}};$n.DEFAULT_UP=new R(0,1,0);var we=class extends $n{constructor(){super(),this.isGroup=!0,this.type="Group"}},fv={type:"move"},uo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new we,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new we,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new we,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,n),g=this._getHandJoint(l,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;l.inputState.pinching&&f>d+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(fv)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new we;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Zg={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Di={h:0,s:0,l:0},ur={h:0,s:0,l:0};function Gf(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Wt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Wn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,me.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=me.workingColorSpace){return this.r=t,this.g=e,this.b=n,me.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=me.workingColorSpace){if(t=tv(t,1),e=Qt(e,0,1),n=Qt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Gf(o,r,t+1/3),this.g=Gf(o,r,t),this.b=Gf(o,r,t-1/3)}return me.colorSpaceToWorking(this,s),this}setStyle(t,e=Wn){function n(r){r!==void 0&&parseFloat(r)<1&&qt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:qt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);qt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Wn){let n=Zg[t.toLowerCase()];return n!==void 0?this.setHex(n,e):qt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=vs(t.r),this.g=vs(t.g),this.b=vs(t.b),this}copyLinearToSRGB(t){return this.r=oo(t.r),this.g=oo(t.g),this.b=oo(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Wn){return me.workingToColorSpace(Fn.copy(this),t),Math.round(Qt(Fn.r*255,0,255))*65536+Math.round(Qt(Fn.g*255,0,255))*256+Math.round(Qt(Fn.b*255,0,255))}getHexString(t=Wn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=me.workingColorSpace){me.workingToColorSpace(Fn.copy(this),e);let n=Fn.r,s=Fn.g,r=Fn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=me.workingColorSpace){return me.workingToColorSpace(Fn.copy(this),e),t.r=Fn.r,t.g=Fn.g,t.b=Fn.b,t}getStyle(t=Wn){me.workingToColorSpace(Fn.copy(this),t);let e=Fn.r,n=Fn.g,s=Fn.b;return t!==Wn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Di),this.setHSL(Di.h+t,Di.s+e,Di.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Di),t.getHSL(ur),Di.s===0&&(Di.h=ur.h),ur.s===0&&(ur.h=Di.h);let n=Uf(Di.h,ur.h,e),s=Uf(Di.s,ur.s,e),r=Uf(Di.l,ur.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Fn=new Wt;Wt.NAMES=Zg;var va=class extends $n{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Si,this.environmentIntensity=1,this.environmentRotation=new Si,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ni=new R,gs=new R,Wf=new R,ys=new R,$r=new R,Zr=new R,z0=new R,Xf=new R,qf=new R,Yf=new R,$f=new qe,Zf=new qe,Jf=new qe,Zn=class i{constructor(t=new R,e=new R,n=new R){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ni.subVectors(t,e),s.cross(Ni);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Ni.subVectors(s,e),gs.subVectors(n,e),Wf.subVectors(t,e);let o=Ni.dot(Ni),a=Ni.dot(gs),c=Ni.dot(Wf),l=gs.dot(gs),h=gs.dot(Wf),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(l*c-a*h)*f,p=(o*h-a*c)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ys)===null?!1:ys.x>=0&&ys.y>=0&&ys.x+ys.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,ys)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,ys.x),c.addScaledVector(o,ys.y),c.addScaledVector(a,ys.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return $f.setScalar(0),Zf.setScalar(0),Jf.setScalar(0),$f.fromBufferAttribute(t,e),Zf.fromBufferAttribute(t,n),Jf.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector($f,r.x),o.addScaledVector(Zf,r.y),o.addScaledVector(Jf,r.z),o}static isFrontFacing(t,e,n,s){return Ni.subVectors(n,e),gs.subVectors(t,e),Ni.cross(gs).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ni.subVectors(this.c,this.b),gs.subVectors(this.a,this.b),Ni.cross(gs).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;$r.subVectors(s,n),Zr.subVectors(r,n),Xf.subVectors(t,n);let c=$r.dot(Xf),l=Zr.dot(Xf);if(c<=0&&l<=0)return e.copy(n);qf.subVectors(t,s);let h=$r.dot(qf),u=Zr.dot(qf);if(h>=0&&u<=h)return e.copy(s);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0&&c-h>0)return o=c/(c-h),e.copy(n).addScaledVector($r,o);Yf.subVectors(t,r);let d=$r.dot(Yf),p=Zr.dot(Yf);if(p>=0&&d<=p)return e.copy(r);let x=d*l-c*p;if(x<=0&&l>=0&&p<=0)return a=l/(l-p),e.copy(n).addScaledVector(Zr,a);let m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return z0.subVectors(r,s),a=(u-h)/(u-h+(d-p)),e.copy(s).addScaledVector(z0,a);let g=1/(m+x+f);return o=x*g,a=f*g,e.copy(n).addScaledVector($r,o).addScaledVector(Zr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ue=class{constructor(t=new R(1/0,1/0,1/0),e=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ui.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ui.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ui.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ui):Ui.fromBufferAttribute(r,o),Ui.applyMatrix4(t.matrixWorld),this.expandByPoint(Ui);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),tl.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),tl.copy(n.boundingBox)),tl.applyMatrix4(t.matrixWorld),this.union(tl)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Ui),Ui.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(ra),el.subVectors(this.max,ra),Jr.subVectors(t.a,ra),Kr.subVectors(t.b,ra),jr.subVectors(t.c,ra),!Kf(dv,Jr,Kr,jr,el)))return!1;Os.subVectors(Kr,Jr),ks.subVectors(jr,Kr),fr.subVectors(Jr,jr);let e=[0,-Os.z,Os.y,0,-ks.z,ks.y,0,-fr.z,fr.y,Os.z,0,-Os.x,ks.z,0,-ks.x,fr.z,0,-fr.x,-Os.y,Os.x,0,-ks.y,ks.x,0,-fr.y,fr.x,0];return Kf(e,Jr,Kr,jr,el)?(nl.crossVectors(Os,ks),e=[nl.x,nl.y,nl.z],Kf(e,Jr,Kr,jr,el)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ui).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ui).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(_s[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),_s[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),_s[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),_s[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),_s[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),_s[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),_s[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),_s[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(_s),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},_s=[new R,new R,new R,new R,new R,new R,new R,new R],Ui=new R,tl=new Ue,Jr=new R,Kr=new R,jr=new R,Os=new R,ks=new R,fr=new R,ra=new R,el=new R,nl=new R,dr=new R,dv=[1,0,0,0,1,0,0,0,1];function Kf(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){dr.fromArray(i,r);let a=s.x*Math.abs(dr.x)+s.y*Math.abs(dr.y)+s.z*Math.abs(dr.z),c=t.dot(dr),l=e.dot(dr),h=n.dot(dr);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var gn=new R,il=new tt,pv=0,je=class extends ts{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:pv++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Wg,this.updateRanges=[],this.gpuType=pi,this.version=0,this._normalizationScale=t!==void 0?Yd(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)il.fromBufferAttribute(this,e),il.applyMatrix3(t),this.setXY(e,il.x,il.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)gn.fromBufferAttribute(this,e),gn.applyMatrix3(t),this.setXYZ(e,gn.x,gn.y,gn.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)gn.fromBufferAttribute(this,e),gn.applyMatrix4(t),this.setXYZ(e,gn.x,gn.y,gn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)gn.fromBufferAttribute(this,e),gn.applyNormalMatrix(t),this.setXYZ(e,gn.x,gn.y,gn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)gn.fromBufferAttribute(this,e),gn.transformDirection(t),this.setXYZ(e,gn.x,gn.y,gn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):ev(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):nv(t,this.array)}};var Sa=class extends je{constructor(t,e,n){super(new Uint8Array(t),e,n)}};var Ma=class extends je{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ba=class extends je{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var se=class extends je{constructor(t,e,n){super(new Float32Array(t),e,n)}},mv=new Ue,oa=new R,jf=new R,Ss=class{constructor(t=new R,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):mv.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;oa.subVectors(t,this.center);let e=oa.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(oa,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(jf.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(oa.copy(t.center).add(jf)),this.expandByPoint(oa.copy(t.center).sub(jf))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},gv=0,xi=new Ht,Qf=new $n,Qr=new R,li=new Ue,aa=new Ue,Zi=new R,sl=new R,rl=new R,sn=class i extends ts{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gv++}),this.uuid=bo(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Kx(t)?ba:Ma)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new jt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return xi.makeRotationFromQuaternion(t),this.applyMatrix4(xi),this}rotateX(t){return xi.makeRotationX(t),this.applyMatrix4(xi),this}rotateY(t){return xi.makeRotationY(t),this.applyMatrix4(xi),this}rotateZ(t){return xi.makeRotationZ(t),this.applyMatrix4(xi),this}translate(t,e,n){return xi.makeTranslation(t,e,n),this.applyMatrix4(xi),this}scale(t,e,n){return xi.makeScale(t,e,n),this.applyMatrix4(xi),this}lookAt(t){return Qf.lookAt(t),Qf.updateMatrix(),this.applyMatrix4(Qf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qr).negate(),this.translate(Qr.x,Qr.y,Qr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new se(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&qt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ue);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Xt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];li.setFromBufferAttribute(r),this.morphTargetsRelative?(sl.addVectors(this.boundingBox.min,li.min),rl.addVectors(this.boundingBox.max,li.max),this.boundingBox.expandByPoint(sl),this.boundingBox.expandByPoint(rl)):(this.boundingBox.expandByPoint(li.min),this.boundingBox.expandByPoint(li.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Xt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ss);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Xt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new R,1/0);return}if(t){let n=this.boundingSphere.center;if(li.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];aa.setFromBufferAttribute(a),this.morphTargetsRelative?(sl.addVectors(li.min,aa.min),rl.addVectors(li.max,aa.max),li.expandByPoint(sl),li.expandByPoint(rl)):(li.expandByPoint(aa.min),li.expandByPoint(aa.max))}li.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Zi.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Zi));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Zi.fromBufferAttribute(a,l),c&&(Qr.fromBufferAttribute(t,l),Zi.add(Qr)),s=Math.max(s,n.distanceToSquared(Zi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Xt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Xt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new je(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let w=0;w<n.count;w++)a[w]=new R,c[w]=new R;let h=new R,u=new R,f=new R,d=new tt,p=new tt,x=new tt,m=new R,g=new R;function y(w,E,I){l[w]=l[E]=l[I]=1,h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,E),f.fromBufferAttribute(n,I),d.fromBufferAttribute(r,w),p.fromBufferAttribute(r,E),x.fromBufferAttribute(r,I),u.sub(h),f.sub(h),p.sub(d),x.sub(d);let P=1/(p.x*x.y-x.x*p.y);isFinite(P)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(P),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(P),a[w].add(m),a[E].add(m),a[I].add(m),c[w].add(g),c[E].add(g),c[I].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let w=0,E=S.length;w<E;++w){let I=S[w],P=I.start,D=I.count;for(let U=P,N=Math.min(t.count,P+D);U<N;U+=3)y(t.getX(U+0),t.getX(U+1),t.getX(U+2))}let v=new R,M=new R,T=new R,_=new R;function b(w){T.fromBufferAttribute(s,w),_.copy(T);let E=a[w];v.copy(E),v.sub(T.multiplyScalar(T.dot(E))).normalize(),v.lengthSq()===0&&(Math.abs(_.x)<.9?v.set(1,0,0):v.set(0,1,0),v.crossVectors(_,v).normalize()),M.crossVectors(_,E);let P=M.dot(c[w])<0?-1:1;o.setXYZW(w,v.x,v.y,v.z,P)}for(let w=0,E=n.count;w<E;++w)l[w]&&b(w);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new je(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new R,r=new R,o=new R,a=new R,c=new R,l=new R,h=new R,u=new R;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),x=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Zi.fromBufferAttribute(t,e),Zi.normalize(),t.setXYZ(e,Zi.x,Zi.y,Zi.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h),d=0,p=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?d=c[x]*a.data.stride+a.offset:d=c[x]*h;for(let g=0;g<h;g++)f[p++]=l[d++]}return new je(f,h,u)}if(this.index===null)return qt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var td=new R,yv=new R,_v=new jt,Xn=class{constructor(t=new R(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=td.subVectors(n,e).cross(yv.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(td),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||_v.getNormalMatrix(t),s=this.coplanarPoint(td).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},xv=0,es=class extends ts{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xv++}),this.uuid=bo(),this.name="",this.type="Material",this.blending=So,this.side=Oi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ed,this.blendDst=wd,this.blendEquation=Mr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Wt(0,0,0),this.blendAlpha=0,this.depthFunc=ao,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=kg,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Pl,this.stencilZFail=Pl,this.stencilZPass=Pl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){qt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){qt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Wt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Xn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new tt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new tt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var xs=new R,ed=new R,ol=new R,al=new R,Ms=class{constructor(t=new R,e=new R(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,xs)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=xs.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(xs.copy(this.origin).addScaledVector(this.direction,e),xs.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){ed.copy(t).add(e).multiplyScalar(.5),ol.copy(e).sub(t).normalize(),al.copy(this.origin).sub(ed);let r=t.distanceTo(e)*.5,o=-this.direction.dot(ol),a=al.dot(this.direction),c=-al.dot(ol),l=al.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*c-a,f=o*a-c,p=r*h,u>=0)if(f>=-p)if(f<=p){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f<=-p?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l):f<=p?(u=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ed).addScaledVector(ol,f),d}intersectSphere(t,e){if(t.radius<0)return null;xs.subVectors(t.center,this.origin);let n=xs.dot(this.direction),s=xs.dot(xs)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,xs)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,u=t.x-o.x,f=t.y-o.y,d=t.z-o.z,p=e.x-o.x,x=e.y-o.y,m=e.z-o.z,g=n.x-o.x,y=n.y-o.y,S=n.z-o.z,v=Math.abs(c),M=Math.abs(l),T=Math.abs(h),_,b,w,E,I,P,D,U,N,B,z,Z;if(v>=M&&v>=T?(w=c,P=u,N=p,Z=g,c>=0?(_=l,b=h,E=f,I=d,D=x,U=m,B=y,z=S):(_=h,b=l,E=d,I=f,D=m,U=x,B=S,z=y)):M>=T?(w=l,P=f,N=x,Z=y,l>=0?(_=h,b=c,E=d,I=u,D=m,U=p,B=S,z=g):(_=c,b=h,E=u,I=d,D=p,U=m,B=g,z=S)):(w=h,P=d,N=m,Z=S,h>=0?(_=c,b=l,E=u,I=f,D=p,U=x,B=g,z=y):(_=l,b=c,E=f,I=u,D=x,U=p,B=y,z=g)),w===0)return null;let W=_/w,q=b/w,ot=1/w,Mt=E-W*P,Vt=I-q*P,Y=D-W*N,ct=U-q*N,At=B-W*Z,Ft=z-q*Z,vt=At*ct-Ft*Y,Ot=Mt*Ft-Vt*At,Be=Y*Vt-ct*Mt;if(s){if(vt<0||Ot<0||Be<0)return null}else if((vt<0||Ot<0||Be<0)&&(vt>0||Ot>0||Be>0))return null;let Bt=vt+Ot+Be;if(Bt===0)return null;let ne=ot*(vt*P+Ot*N+Be*Z);return(Bt>0?ne<0:ne>0)?null:this.at(ne/Bt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},yn=class extends es{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Si,this.combine=Za,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},V0=new Ht,pr=new Ms,cl=new Ss,H0=new R,ll=new R,hl=new R,ul=new R,G0=new R,W0=new R,X0=new R,fl=new tt,dl=new tt,pl=new tt,nd=new qe,ml=new qe,q0=new R,gl=new R,Ye=class extends $n{constructor(t=new sn,e=new yn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let c=this.morphTargetInfluences;if(o&&c){ml.setScalar(0);for(let l=0,h=o.length;l<h;l++){let u=c[l];u!==0&&(nd.fromBufferAttribute(o[l],e),a?ml.addScaledVector(nd,u):ml.addScaledVector(nd.sub(n),u))}n.add(ml)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),cl.copy(n.boundingSphere),cl.applyMatrix4(r),pr.copy(t.ray).recast(t.near),!(cl.containsPoint(pr.origin)===!1&&(pr.intersectSphere(cl,H0)===null||pr.origin.distanceToSquared(H0)>(t.far-t.near)**2))&&(V0.copy(r).invert(),pr.copy(t.ray).applyMatrix4(V0),!(n.boundingBox!==null&&pr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,pr)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=o[m.materialIndex],y=Math.max(m.start,d.start),S=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let v=y,M=S;v<M;v+=3){let T=a.getX(v),_=a.getX(v+1),b=a.getX(v+2);s=yl(this,g,t,n,l,h,u,T,_,b),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let y=a.getX(m),S=a.getX(m+1),v=a.getX(m+2);s=yl(this,o,t,n,l,h,u,y,S,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=o[m.materialIndex],y=Math.max(m.start,d.start),S=Math.min(c.count,Math.min(m.start+m.count,d.start+d.count));for(let v=y,M=S;v<M;v+=3){let T=v,_=v+1,b=v+2;s=yl(this,g,t,n,l,h,u,T,_,b),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let y=m,S=m+1,v=m+2;s=yl(this,o,t,n,l,h,u,y,S,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function vv(i,t,e,n,s,r,o,a){let c;if(t.side===Mn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===Oi,a),c===null)return null;gl.copy(a),gl.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(gl);return l<e.near||l>e.far?null:{distance:l,point:gl.clone(),object:i}}function yl(i,t,e,n,s,r,o,a,c,l){i.getVertexAttribute("position",a,ll),i.getVertexAttribute("position",c,hl),i.getVertexAttribute("position",l,ul);let h=vv(i,t,e,n,ll,hl,ul,q0);if(h){let u=new R;Zn.getBarycoord(q0,ll,hl,ul,u),s&&(i.getVertexAttribute("uv",a,fl),i.getVertexAttribute("uv",c,dl),i.getVertexAttribute("uv",l,pl),h.uv=new tt().addScaledVector(fl,u.x).addScaledVector(dl,u.y).addScaledVector(pl,u.z)),r&&(i.getVertexAttribute("uv1",a,fl),i.getVertexAttribute("uv1",c,dl),i.getVertexAttribute("uv1",l,pl),h.uv1=new tt().addScaledVector(fl,u.x).addScaledVector(dl,u.y).addScaledVector(pl,u.z)),o&&(i.getVertexAttribute("normal",a,G0),i.getVertexAttribute("normal",c,W0),i.getVertexAttribute("normal",l,X0),h.normal=new R().addScaledVector(G0,u.x).addScaledVector(W0,u.y).addScaledVector(X0,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new R,materialIndex:0};Zn.getNormal(ll,hl,ul,f.normal),h.face=f,h.barycoord=u}return h}var Ta=class extends Yn{constructor(t=null,e=1,n=1,s,r,o,a,c,l=Qe,h=Qe,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ea=class extends je{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},to=new Ht,Y0=new Ht,_l=[],$0=new Ue,Sv=new Ht,ca=new Ye,la=new Ss,yr=class extends Ye{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ea(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Sv)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ue),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,to),$0.copy(t.boundingBox).applyMatrix4(to),this.boundingBox.union($0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ss),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,to),la.copy(t.boundingSphere).applyMatrix4(to),this.boundingSphere.union(la)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(ca.geometry=this.geometry,ca.material=this.material,ca.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),la.copy(this.boundingSphere),la.applyMatrix4(n),t.ray.intersectsSphere(la)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,to),Y0.multiplyMatrices(n,to),ca.matrixWorld=Y0,ca.raycast(t,_l);for(let o=0,a=_l.length;o<a;o++){let c=_l[o];c.instanceId=r,c.object=this,e.push(c)}_l.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ea(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ta(new Float32Array(s*this.count),s,this.count,xh,pi));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},mr=new Ss,Mv=new tt(.5,.5),xl=new R,zs=class{constructor(t=new Xn,e=new Xn,n=new Xn,s=new Xn,r=new Xn,o=new Xn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=vi,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],x=r[9],m=r[10],g=r[11],y=r[12],S=r[13],v=r[14],M=r[15];if(s[0].setComponents(l-o,d-h,g-p,M-y).normalize(),s[1].setComponents(l+o,d+h,g+p,M+y).normalize(),s[2].setComponents(l+a,d+u,g+x,M+S).normalize(),s[3].setComponents(l-a,d-u,g-x,M-S).normalize(),n)s[4].setComponents(c,f,m,v).normalize(),s[5].setComponents(l-c,d-f,g-m,M-v).normalize();else if(s[4].setComponents(l-c,d-f,g-m,M-v).normalize(),e===vi)s[5].setComponents(l+c,d+f,g+m,M+v).normalize();else if(e===co)s[5].setComponents(c,f,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),mr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),mr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(mr)}intersectsSprite(t){mr.center.set(0,0,0);let e=Mv.distanceTo(t.center);return mr.radius=.7071067811865476+e,mr.applyMatrix4(t.matrixWorld),this.intersectsSphere(mr)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(xl.x=s.normal.x>0?t.max.x:t.min.x,xl.y=s.normal.y>0?t.max.y:t.min.y,xl.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(xl)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Z0=new Ht,Xl=class i{constructor(){this.coordinateSystem=vi,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Z0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new zs),n[s].setFromProjectionMatrix(Z0,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new zs),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var fo=class extends es{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Wt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},ql=new R,Yl=new R,J0=new Ht,ha=new Ms,vl=new Ss,id=new R,K0=new R,wa=class extends $n{constructor(t=new sn,e=new fo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)ql.fromBufferAttribute(e,s-1),Yl.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=ql.distanceTo(Yl);t.setAttribute("lineDistance",new se(n,1))}else qt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),vl.copy(n.boundingSphere),vl.applyMatrix4(s),vl.radius+=r,t.ray.intersectsSphere(vl)===!1)return;J0.copy(s).invert(),ha.copy(t.ray).applyMatrix4(J0);let a=r/s.getMaxScaleOnAxis(),c=a*a,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let x=d,m=p-1;x<m;x+=l){let g=h.getX(x),y=h.getX(x+1),S=Sl(this,t,ha,c,g,y,x);S&&e.push(S)}if(this.isLineLoop){let x=h.getX(p-1),m=h.getX(d),g=Sl(this,t,ha,c,x,m,p-1);g&&e.push(g)}}else{let d=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let x=d,m=p-1;x<m;x+=l){let g=Sl(this,t,ha,c,x,x+1,x);g&&e.push(g)}if(this.isLineLoop){let x=Sl(this,t,ha,c,p-1,d,p-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Sl(i,t,e,n,s,r,o){let a=i.geometry.attributes.position;if(ql.fromBufferAttribute(a,s),Yl.fromBufferAttribute(a,r),e.distanceSqToSegment(ql,Yl,id,K0)>n)return;id.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(id);if(!(l<t.near||l>t.far))return{distance:l,point:K0.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Aa=class extends Yn{constructor(t=[],e=ws,n,s,r,o,a,c,l,h){super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ca=class extends Yn{constructor(t,e,n,s,r,o,a,c,l){super(t,e,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var bs=class extends Yn{constructor(t,e,n=ki,s,r,o,a=Qe,c=Qe,l,h=Qi,u=1){if(h!==Qi&&h!==is)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ho(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Ra=class extends bs{constructor(t,e=ki,n=ws,s,r,o=Qe,a=Qe,c,l=Qi){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Pa=class extends Yn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Mi=class i extends sn{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new se(l,3)),this.setAttribute("normal",new se(h,3)),this.setAttribute("uv",new se(u,2));function p(x,m,g,y,S,v,M,T,_,b,w){let E=v/_,I=M/b,P=v/2,D=M/2,U=T/2,N=_+1,B=b+1,z=0,Z=0,W=new R;for(let q=0;q<B;q++){let ot=q*I-D;for(let Mt=0;Mt<N;Mt++){let Vt=Mt*E-P;W[x]=Vt*y,W[m]=ot*S,W[g]=U,l.push(W.x,W.y,W.z),W[x]=0,W[m]=0,W[g]=T>0?1:-1,h.push(W.x,W.y,W.z),u.push(Mt/_),u.push(1-q/b),z+=1}}for(let q=0;q<b;q++)for(let ot=0;ot<_;ot++){let Mt=f+ot+N*q,Vt=f+ot+N*(q+1),Y=f+(ot+1)+N*(q+1),ct=f+(ot+1)+N*q;c.push(Mt,Vt,ct),c.push(Vt,Y,ct),Z+=6}a.addGroup(d,Z,w),d+=Z,f+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},po=class i extends sn{constructor(t=1,e=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],c=[],l=[],h=e/2,u=Math.PI/2*t,f=e,d=2*u+f,p=n*2+r,x=s+1,m=new R,g=new R;for(let y=0;y<=p;y++){let S=0,v=0,M=0,T=0;if(y<=n){let w=y/n,E=w*Math.PI/2;v=-h-t*Math.cos(E),M=t*Math.sin(E),T=-t*Math.cos(E),S=w*u}else if(y<=n+r){let w=(y-n)/r;v=-h+w*e,M=t,T=0,S=u+w*f}else{let w=(y-n-r)/n,E=w*Math.PI/2;v=h+t*Math.sin(E),M=t*Math.cos(E),T=t*Math.sin(E),S=u+f+w*u}let _=Math.max(0,Math.min(1,S/d)),b=0;y===0?b=-.5/s:y===p&&(b=.5/s);for(let w=0;w<=s;w++){let E=w/s,I=E*Math.PI*2,P=Math.sin(I),D=Math.cos(I);g.x=-M*D,g.y=v,g.z=M*P,a.push(g.x,g.y,g.z),m.set(-M*D,T,M*P),m.normalize(),c.push(m.x,m.y,m.z),l.push(E+b,_)}if(y>0){let w=(y-1)*x;for(let E=0;E<s;E++){let I=w+E,P=w+E+1,D=y*x+E,U=y*x+E+1;o.push(I,P,D),o.push(P,U,D)}}}this.setIndex(o),this.setAttribute("position",new se(a,3)),this.setAttribute("normal",new se(c,3)),this.setAttribute("uv",new se(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},_r=class i extends sn{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],l=new R,h=new tt;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){let d=n+u/e*s;l.x=t*Math.cos(d),l.y=t*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[f]/t+1)/2,h.y=(o[f+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new se(o,3)),this.setAttribute("normal",new se(a,3)),this.setAttribute("uv",new se(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Fi=class i extends sn{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,x=[],m=n/2,g=0;y(),o===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new se(u,3)),this.setAttribute("normal",new se(f,3)),this.setAttribute("uv",new se(d,2));function y(){let v=new R,M=new R,T=0,_=(e-t)/n;for(let b=0;b<=r;b++){let w=[],E=b/r,I=E*(e-t)+t;for(let P=0;P<=s;P++){let D=P/s,U=D*c+a,N=Math.sin(U),B=Math.cos(U);M.x=I*N,M.y=-E*n+m,M.z=I*B,u.push(M.x,M.y,M.z),v.set(N,_,B).normalize(),f.push(v.x,v.y,v.z),d.push(D,1-E),w.push(p++)}x.push(w)}for(let b=0;b<s;b++)for(let w=0;w<r;w++){let E=x[w][b],I=x[w+1][b],P=x[w+1][b+1],D=x[w][b+1];(t>0||w!==0)&&(h.push(E,I,D),T+=3),(e>0||w!==r-1)&&(h.push(I,P,D),T+=3)}l.addGroup(g,T,0),g+=T}function S(v){let M=p,T=new tt,_=new R,b=0,w=v===!0?t:e,E=v===!0?1:-1;for(let P=1;P<=s;P++)u.push(0,m*E,0),f.push(0,E,0),d.push(.5,.5),p++;let I=p;for(let P=0;P<=s;P++){let U=P/s*c+a,N=Math.cos(U),B=Math.sin(U);_.x=w*B,_.y=m*E,_.z=w*N,u.push(_.x,_.y,_.z),f.push(0,E,0),T.x=N*.5+.5,T.y=B*.5*E+.5,d.push(T.x,T.y),p++}for(let P=0;P<s;P++){let D=M+P,U=I+P;v===!0?h.push(U,U+1,D):h.push(U+1,U,D),b+=3}l.addGroup(g,b,v===!0?1:2),g+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ns=class i extends Fi{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},$l=class i extends sn{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new se(r,3)),this.setAttribute("normal",new se(r.slice(),3)),this.setAttribute("uv",new se(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){let S=new R,v=new R,M=new R;for(let T=0;T<e.length;T+=3)d(e[T+0],S),d(e[T+1],v),d(e[T+2],M),c(S,v,M,y)}function c(y,S,v,M){let T=M+1,_=[];for(let b=0;b<=T;b++){_[b]=[];let w=y.clone().lerp(v,b/T),E=S.clone().lerp(v,b/T),I=T-b;for(let P=0;P<=I;P++)P===0&&b===T?_[b][P]=w:_[b][P]=w.clone().lerp(E,P/I)}for(let b=0;b<T;b++)for(let w=0;w<2*(T-b)-1;w++){let E=Math.floor(w/2);w%2===0?(f(_[b][E+1]),f(_[b+1][E]),f(_[b][E])):(f(_[b][E+1]),f(_[b+1][E+1]),f(_[b+1][E]))}}function l(y){let S=new R;for(let v=0;v<r.length;v+=3)S.x=r[v+0],S.y=r[v+1],S.z=r[v+2],S.normalize().multiplyScalar(y),r[v+0]=S.x,r[v+1]=S.y,r[v+2]=S.z}function h(){let y=new R;for(let S=0;S<r.length;S+=3){y.x=r[S+0],y.y=r[S+1],y.z=r[S+2];let v=m(y)/2/Math.PI+.5,M=g(y)/Math.PI+.5;o.push(v,1-M)}p(),u()}function u(){for(let y=0;y<o.length;y+=6){let S=o[y+0],v=o[y+2],M=o[y+4],T=Math.max(S,v,M),_=Math.min(S,v,M);T>.9&&_<.1&&(S<.2&&(o[y+0]+=1),v<.2&&(o[y+2]+=1),M<.2&&(o[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function d(y,S){let v=y*3;S.x=t[v+0],S.y=t[v+1],S.z=t[v+2]}function p(){let y=new R,S=new R,v=new R,M=new R,T=new tt,_=new tt,b=new tt;for(let w=0,E=0;w<r.length;w+=9,E+=6){y.set(r[w+0],r[w+1],r[w+2]),S.set(r[w+3],r[w+4],r[w+5]),v.set(r[w+6],r[w+7],r[w+8]),T.set(o[E+0],o[E+1]),_.set(o[E+2],o[E+3]),b.set(o[E+4],o[E+5]),M.copy(y).add(S).add(v).divideScalar(3);let I=m(M);x(T,E+0,y,I),x(_,E+2,S,I),x(b,E+4,v,I)}}function x(y,S,v,M){M<0&&y.x===1&&(o[S]=y.x-1),v.x===0&&v.z===0&&(o[S]=M/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function g(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var fi=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){qt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new tt:new R);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new R,s=[],r=[],o=[],a=new R,c=new Ht;for(let d=0;d<=t;d++){let p=d/t;s[d]=this.getTangentAt(p,new R)}r[0]=new R,o[0]=new R;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(Qt(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(a,p))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(Qt(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],d*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},mo=class extends fi{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new tt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,d=l-this.aY;c=f*h-d*u+this.aX,l=f*u+d*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Zl=class extends mo{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function $d(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,d=(a-o)/h-(c-o)/(h+u)+(c-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var j0=new R,Q0=new R,sd=new $d,rd=new $d,od=new $d,Jl=class extends fi{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new R){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Q0.subVectors(s[0],s[1]).add(s[0]),l=Q0);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(j0.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=j0),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),sd.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,p,x,m),rd.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,p,x,m),od.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,p,x,m)}else this.curveType==="catmullrom"&&(sd.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),rd.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),od.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(sd.calc(c),rd.calc(c),od.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new R().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function tg(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function bv(i,t){let e=1-i;return e*e*t}function Tv(i,t){return 2*(1-i)*i*t}function Ev(i,t){return i*i*t}function fa(i,t,e,n){return bv(i,t)+Tv(i,e)+Ev(i,n)}function wv(i,t){let e=1-i;return e*e*e*t}function Av(i,t){let e=1-i;return 3*e*e*i*t}function Cv(i,t){return 3*(1-i)*i*i*t}function Rv(i,t){return i*i*i*t}function da(i,t,e,n,s){return wv(i,t)+Av(i,e)+Cv(i,n)+Rv(i,s)}var Ia=class extends fi{constructor(t=new tt,e=new tt,n=new tt,s=new tt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new tt){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(da(t,s.x,r.x,o.x,a.x),da(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Kl=class extends fi{constructor(t=new R,e=new R,n=new R,s=new R){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new R){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(da(t,s.x,r.x,o.x,a.x),da(t,s.y,r.y,o.y,a.y),da(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},La=class extends fi{constructor(t=new tt,e=new tt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new tt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new tt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},jl=class extends fi{constructor(t=new R,e=new R){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new R){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new R){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Da=class extends fi{constructor(t=new tt,e=new tt,n=new tt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new tt){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(fa(t,s.x,r.x,o.x),fa(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ql=class extends fi{constructor(t=new R,e=new R,n=new R){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new R){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(fa(t,s.x,r.x,o.x),fa(t,s.y,r.y,o.y),fa(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Na=class extends fi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new tt){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(tg(a,c.x,l.x,h.x,u.x),tg(a,c.y,l.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new tt().fromArray(s))}return this}},dd=Object.freeze({__proto__:null,ArcCurve:Zl,CatmullRomCurve3:Jl,CubicBezierCurve:Ia,CubicBezierCurve3:Kl,EllipseCurve:mo,LineCurve:La,LineCurve3:jl,QuadraticBezierCurve:Da,QuadraticBezierCurve3:Ql,SplineCurve:Na}),th=class extends fi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new dd[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new dd[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},Ua=class extends th{constructor(t){super(),this.type="Path",this.currentPoint=new tt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new La(this.currentPoint.clone(),new tt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Da(this.currentPoint.clone(),new tt(t,e),new tt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){let a=new Ia(this.currentPoint.clone(),new tt(t,e),new tt(n,s),new tt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Na(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){let l=new mo(t,e,n,s,r,o,a,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Ts=class extends Ua{constructor(t){super(t),this.uuid=bo(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Ua().fromJSON(s))}return this}};function Pv(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Jg(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=Uv(i,t,r,e)),i.length>80*e){a=i[0],c=i[1];let h=a,u=c;for(let f=e;f<s;f+=e){let d=i[f],p=i[f+1];d<a&&(a=d),p<c&&(c=p),d>h&&(h=d),p>u&&(u=p)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return Fa(r,o,e,a,c,l,0),o}function Jg(i,t,e,n,s){let r;if(s===qv(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=eg(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=eg(o/n|0,i[o],i[o+1],r);return r&&go(r,r.next)&&(ka(r),r=r.next),r}function xr(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(go(e,e.next)||rn(e.prev,e,e.next)===0)){if(ka(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Fa(i,t,e,n,s,r,o){if(!i)return;!o&&r&&zv(i,n,s,r);let a=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?Lv(i,n,s,r):Iv(i)){t.push(c.i,i.i,l.i),ka(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=Dv(xr(i),t),Fa(i,t,e,n,s,r,2)):o===2&&Nv(i,t,e,n,s,r):Fa(xr(i),t,e,n,s,r,1);break}}}function Iv(i){let t=i.prev,e=i,n=i.next;if(rn(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,h=Math.min(s,r,o),u=Math.min(a,c,l),f=Math.max(s,r,o),d=Math.max(a,c,l),p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&ua(s,a,r,c,o,l,p.x,p.y)&&rn(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Lv(i,t,e,n){let s=i.prev,r=i,o=i.next;if(rn(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,h=s.y,u=r.y,f=o.y,d=Math.min(a,c,l),p=Math.min(h,u,f),x=Math.max(a,c,l),m=Math.max(h,u,f),g=pd(d,p,t,e,n),y=pd(x,m,t,e,n),S=i.prevZ,v=i.nextZ;for(;S&&S.z>=g&&v&&v.z<=y;){if(S.x>=d&&S.x<=x&&S.y>=p&&S.y<=m&&S!==s&&S!==o&&ua(a,h,c,u,l,f,S.x,S.y)&&rn(S.prev,S,S.next)>=0||(S=S.prevZ,v.x>=d&&v.x<=x&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&ua(a,h,c,u,l,f,v.x,v.y)&&rn(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;S&&S.z>=g;){if(S.x>=d&&S.x<=x&&S.y>=p&&S.y<=m&&S!==s&&S!==o&&ua(a,h,c,u,l,f,S.x,S.y)&&rn(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;v&&v.z<=y;){if(v.x>=d&&v.x<=x&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&ua(a,h,c,u,l,f,v.x,v.y)&&rn(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Dv(i,t){let e=i;do{let n=e.prev,s=e.next.next;!go(n,s)&&jg(n,e,e.next,s)&&Oa(n,s)&&Oa(s,n)&&(t.push(n.i,e.i,s.i),ka(e),ka(e.next),e=i=s),e=e.next}while(e!==i);return xr(e)}function Nv(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Gv(o,a)){let c=Qg(o,a);o=xr(o,o.next),c=xr(c,c.next),Fa(o,t,e,n,s,r,0),Fa(c,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function Uv(i,t,e,n){let s=[];for(let r=0,o=t.length;r<o;r++){let a=t[r]*n,c=r<o-1?t[r+1]*n:i.length,l=Jg(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(Hv(l))}s.sort(Fv);for(let r=0;r<s.length;r++)e=Ov(s[r],e);return e}function Fv(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Ov(i,t){let e=kv(i,t);if(!e)return t;let n=Qg(e,i);return xr(n,n.next),xr(e,e.next)}function kv(i,t){let e=t,n=i.x,s=i.y,r=-1/0,o;if(go(i,e))return e;do{if(go(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,o=e.x<e.next.x?e:e.next,u===n))return o}e=e.next}while(e!==t);if(!o)return null;let a=o,c=o.x,l=o.y,h=1/0;e=o;do{if(n>=e.x&&e.x>=c&&n!==e.x&&Kg(s<l?n:r,s,c,l,s<l?r:n,s,e.x,e.y)){let u=Math.abs(s-e.y)/(n-e.x);Oa(e,i)&&(u<h||u===h&&(e.x>o.x||e.x===o.x&&Bv(o,e)))&&(o=e,h=u)}e=e.next}while(e!==a);return o}function Bv(i,t){return rn(i.prev,i,t.prev)<0&&rn(t.next,i,i.next)<0}function zv(i,t,e,n){let s=i;do s.z===0&&(s.z=pd(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Vv(s)}function Vv(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let l=0;l<e&&(a++,o=o.nextZ,!!o);l++);let c=e;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function pd(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Hv(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Kg(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function ua(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&Kg(i,t,e,n,s,r,o,a)}function Gv(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Wv(i,t)&&(Oa(i,t)&&Oa(t,i)&&Xv(i,t)&&(rn(i.prev,i,t.prev)||rn(i,t.prev,t))||go(i,t)&&rn(i.prev,i,i.next)>0&&rn(t.prev,t,t.next)>0)}function rn(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function go(i,t){return i.x===t.x&&i.y===t.y}function jg(i,t,e,n){let s=bl(rn(i,t,e)),r=bl(rn(i,t,n)),o=bl(rn(e,n,i)),a=bl(rn(e,n,t));return!!(s!==r&&o!==a||s===0&&Ml(i,e,t)||r===0&&Ml(i,n,t)||o===0&&Ml(e,i,n)||a===0&&Ml(e,t,n))}function Ml(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function bl(i){return i>0?1:i<0?-1:0}function Wv(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&jg(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Oa(i,t){return rn(i.prev,i,i.next)<0?rn(i,t,i.next)>=0&&rn(i,i.prev,t)>=0:rn(i,t,i.prev)<0||rn(i,i.next,t)<0}function Xv(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Qg(i,t){let e=md(i.i,i.x,i.y),n=md(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function eg(i,t,e,n){let s=md(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function ka(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function md(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function qv(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var gd=class{static triangulate(t,e,n=2){return Pv(t,e,n)}},gr=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];ng(t),ig(n,t);let o=t.length;e.forEach(ng);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,ig(n,e[c]);let a=gd.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function ng(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function ig(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Vs=class i extends sn{constructor(t=new Ts([new tt(.5,.5),new tt(-.5,.5),new tt(-.5,-.5),new tt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){let l=t[a];o(l)}this.setAttribute("position",new se(s,3)),this.setAttribute("uv",new se(r,2)),this.computeVertexNormals();function o(a){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:Yv,S,v=!1,M,T,_,b;if(g){S=g.getSpacedPoints(h),v=!0,f=!1;let Q=g.isCatmullRomCurve3?g.closed:!1;M=g.computeFrenetFrames(h,Q),T=new R,_=new R,b=new R}f||(m=0,d=0,p=0,x=0);let w=a.extractPoints(l),E=w.shape,I=w.holes;!gr.isClockWise(E)&&(E=E.reverse());for(let Q=0,pt=I.length;Q<pt;Q++){let lt=I[Q];gr.isClockWise(lt)&&(I[Q]=lt.reverse())}function D(Q){let lt=10000000000000001e-36,Ct=Q[0];for(let xt=1;xt<=Q.length;xt++){let te=xt%Q.length,Ut=Q[te],ce=Ut.x-Ct.x,de=Ut.y-Ct.y,ve=ce*ce+de*de,k=Math.max(Math.abs(Ut.x),Math.abs(Ut.y),Math.abs(Ct.x),Math.abs(Ct.y)),pn=lt*k*k;if(ve<=pn){Q.splice(te,1),xt--;continue}Ct=Ut}}D(E),I.forEach(D);let U=I.length,N=E;for(let Q=0;Q<U;Q++){let pt=I[Q];E=E.concat(pt)}function B(Q,pt,lt){return pt||Xt("ExtrudeGeometry: vec does not exist"),Q.clone().addScaledVector(pt,lt)}let z=E.length;function Z(Q,pt,lt){let Ct,xt,te,Ut=Q.x-pt.x,ce=Q.y-pt.y,de=lt.x-Q.x,ve=lt.y-Q.y,k=Ut*Ut+ce*ce,pn=Ut*ve-ce*de;if(Math.abs(pn)>Number.EPSILON){let le=Math.sqrt(k),ze=Math.sqrt(de*de+ve*ve),ft=pt.x-ce/le,ln=pt.y+Ut/le,Gt=lt.x-ve/ze,Kt=lt.y+de/ze,L=((Gt-ft)*ve-(Kt-ln)*de)/(Ut*ve-ce*de);Ct=ft+Ut*L-Q.x,xt=ln+ce*L-Q.y;let A=Ct*Ct+xt*xt;if(A<=2)return new tt(Ct,xt);te=Math.sqrt(A/2)}else{let le=!1;Ut>Number.EPSILON?de>Number.EPSILON&&(le=!0):Ut<-Number.EPSILON?de<-Number.EPSILON&&(le=!0):Math.sign(ce)===Math.sign(ve)&&(le=!0),le?(Ct=-ce,xt=Ut,te=Math.sqrt(k)):(Ct=Ut,xt=ce,te=Math.sqrt(k/2))}return new tt(Ct/te,xt/te)}let W=[];for(let Q=0,pt=N.length,lt=pt-1,Ct=Q+1;Q<pt;Q++,lt++,Ct++)lt===pt&&(lt=0),Ct===pt&&(Ct=0),W[Q]=Z(N[Q],N[lt],N[Ct]);let q=[],ot,Mt=W.concat();for(let Q=0,pt=U;Q<pt;Q++){let lt=I[Q];ot=[];for(let Ct=0,xt=lt.length,te=xt-1,Ut=Ct+1;Ct<xt;Ct++,te++,Ut++)te===xt&&(te=0),Ut===xt&&(Ut=0),ot[Ct]=Z(lt[Ct],lt[te],lt[Ut]);q.push(ot),Mt=Mt.concat(ot)}let Vt;if(m===0)Vt=gr.triangulateShape(N,I);else{let Q=[],pt=[];for(let lt=0;lt<m;lt++){let Ct=lt/m,xt=d*Math.cos(Ct*Math.PI/2),te=p*Math.sin(Ct*Math.PI/2)+x;for(let Ut=0,ce=N.length;Ut<ce;Ut++){let de=B(N[Ut],W[Ut],te);Ot(de.x,de.y,-xt),Ct===0&&Q.push(de)}for(let Ut=0,ce=U;Ut<ce;Ut++){let de=I[Ut];ot=q[Ut];let ve=[];for(let k=0,pn=de.length;k<pn;k++){let le=B(de[k],ot[k],te);Ot(le.x,le.y,-xt),Ct===0&&ve.push(le)}Ct===0&&pt.push(ve)}}Vt=gr.triangulateShape(Q,pt)}let Y=Vt.length,ct=p+x;for(let Q=0;Q<z;Q++){let pt=f?B(E[Q],Mt[Q],ct):E[Q];v?(_.copy(M.normals[0]).multiplyScalar(pt.x),T.copy(M.binormals[0]).multiplyScalar(pt.y),b.copy(S[0]).add(_).add(T),Ot(b.x,b.y,b.z)):Ot(pt.x,pt.y,0)}for(let Q=1;Q<=h;Q++)for(let pt=0;pt<z;pt++){let lt=f?B(E[pt],Mt[pt],ct):E[pt];v?(_.copy(M.normals[Q]).multiplyScalar(lt.x),T.copy(M.binormals[Q]).multiplyScalar(lt.y),b.copy(S[Q]).add(_).add(T),Ot(b.x,b.y,b.z)):Ot(lt.x,lt.y,u/h*Q)}for(let Q=m-1;Q>=0;Q--){let pt=Q/m,lt=d*Math.cos(pt*Math.PI/2),Ct=p*Math.sin(pt*Math.PI/2)+x;for(let xt=0,te=N.length;xt<te;xt++){let Ut=B(N[xt],W[xt],Ct);Ot(Ut.x,Ut.y,u+lt)}for(let xt=0,te=I.length;xt<te;xt++){let Ut=I[xt];ot=q[xt];for(let ce=0,de=Ut.length;ce<de;ce++){let ve=B(Ut[ce],ot[ce],Ct);v?Ot(ve.x,ve.y+S[h-1].y,S[h-1].x+lt):Ot(ve.x,ve.y,u+lt)}}}At(),Ft();function At(){let Q=s.length/3;if(f){let pt=0,lt=z*pt;for(let Ct=0;Ct<Y;Ct++){let xt=Vt[Ct];Be(xt[2]+lt,xt[1]+lt,xt[0]+lt)}pt=h+m*2,lt=z*pt;for(let Ct=0;Ct<Y;Ct++){let xt=Vt[Ct];Be(xt[0]+lt,xt[1]+lt,xt[2]+lt)}}else{for(let pt=0;pt<Y;pt++){let lt=Vt[pt];Be(lt[2],lt[1],lt[0])}for(let pt=0;pt<Y;pt++){let lt=Vt[pt];Be(lt[0]+z*h,lt[1]+z*h,lt[2]+z*h)}}n.addGroup(Q,s.length/3-Q,0)}function Ft(){let Q=s.length/3,pt=0;vt(N,pt),pt+=N.length;for(let lt=0,Ct=I.length;lt<Ct;lt++){let xt=I[lt];vt(xt,pt),pt+=xt.length}n.addGroup(Q,s.length/3-Q,1)}function vt(Q,pt){let lt=Q.length;for(;--lt>=0;){let Ct=lt,xt=lt-1;xt<0&&(xt=Q.length-1);for(let te=0,Ut=h+m*2;te<Ut;te++){let ce=z*te,de=z*(te+1),ve=pt+Ct+ce,k=pt+xt+ce,pn=pt+xt+de,le=pt+Ct+de;Bt(ve,k,pn,le)}}}function Ot(Q,pt,lt){c.push(Q),c.push(pt),c.push(lt)}function Be(Q,pt,lt){ne(Q),ne(pt),ne(lt);let Ct=s.length/3,xt=y.generateTopUV(n,s,Ct-3,Ct-2,Ct-1);ge(xt[0]),ge(xt[1]),ge(xt[2])}function Bt(Q,pt,lt,Ct){ne(Q),ne(pt),ne(Ct),ne(pt),ne(lt),ne(Ct);let xt=s.length/3,te=y.generateSideWallUV(n,s,xt-6,xt-3,xt-2,xt-1);ge(te[0]),ge(te[1]),ge(te[3]),ge(te[1]),ge(te[2]),ge(te[3])}function ne(Q){s.push(c[Q*3+0]),s.push(c[Q*3+1]),s.push(c[Q*3+2])}function ge(Q){r.push(Q.x),r.push(Q.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return $v(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,o=t.shapes.length;r<o;r++){let a=e[t.shapes[r]];n.push(a)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new dd[s.type]().fromJSON(s)),new i(n,t.options)}},Yv={generateTopUV:function(i,t,e,n,s){let r=t[e*3],o=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],h=t[s*3+1];return[new tt(r,o),new tt(a,c),new tt(l,h)]},generateSideWallUV:function(i,t,e,n,s,r){let o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],u=t[n*3+2],f=t[s*3],d=t[s*3+1],p=t[s*3+2],x=t[r*3],m=t[r*3+1],g=t[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new tt(o,1-c),new tt(l,1-u),new tt(f,1-p),new tt(x,1-g)]:[new tt(a,1-c),new tt(h,1-u),new tt(d,1-p),new tt(m,1-g)]}};function $v(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Ba=class i extends sn{constructor(t=[new tt(0,-.5),new tt(.5,0),new tt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Qt(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],h=1/e,u=new R,f=new tt,d=new R,p=new R,x=new R,m=0,g=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,x.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:x.normalize(),c.push(x.x,x.y,x.z);break;default:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,p.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),c.push(d.x,d.y,d.z),x.copy(p)}for(let y=0;y<=e;y++){let S=n+y*h*s,v=Math.sin(S),M=Math.cos(S);for(let T=0;T<=t.length-1;T++){u.x=t[T].x*v,u.y=t[T].y,u.z=t[T].x*M,o.push(u.x,u.y,u.z),f.x=y/e,f.y=T/(t.length-1),a.push(f.x,f.y);let _=c[3*T+0]*v,b=c[3*T+1],w=c[3*T+0]*M;l.push(_,b,w)}}for(let y=0;y<e;y++)for(let S=0;S<t.length-1;S++){let v=S+y*t.length,M=v,T=v+t.length,_=v+t.length+1,b=v+1;r.push(M,T,b),r.push(_,b,T)}this.setIndex(r),this.setAttribute("position",new se(o,3)),this.setAttribute("uv",new se(a,2)),this.setAttribute("normal",new se(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}},za=class i extends $l{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},bi=class i extends sn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=t/a,f=e/c,d=[],p=[],x=[],m=[];for(let g=0;g<h;g++){let y=g*f-o;for(let S=0;S<l;S++){let v=S*u-r;p.push(v,-y,0),x.push(0,0,1),m.push(S/a),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let y=0;y<a;y++){let S=y+l*g,v=y+l*(g+1),M=y+1+l*(g+1),T=y+1+l*g;d.push(S,v,T),d.push(v,M,T)}this.setIndex(d),this.setAttribute("position",new se(p,3)),this.setAttribute("normal",new se(x,3)),this.setAttribute("uv",new se(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Va=class i extends sn{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],c=[],l=[],h=[],u=t,f=(e-t)/s,d=new R,p=new tt;for(let x=0;x<=s;x++){for(let m=0;m<=n;m++){let g=r+m/n*o;d.x=u*Math.cos(g),d.y=u*Math.sin(g),c.push(d.x,d.y,d.z),l.push(0,0,1),p.x=(d.x/e+1)/2,p.y=(d.y/e+1)/2,h.push(p.x,p.y)}u+=f}for(let x=0;x<s;x++){let m=x*(n+1);for(let g=0;g<n;g++){let y=g+m,S=y,v=y+n+1,M=y+n+2,T=y+1;a.push(S,v,T),a.push(v,M,T)}}this.setIndex(a),this.setAttribute("position",new se(c,3)),this.setAttribute("normal",new se(l,3)),this.setAttribute("uv",new se(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Hs=class i extends sn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new R,f=new R,d=[],p=[],x=[],m=[];for(let g=0;g<=n;g++){let y=[],S=g/n,v=o+S*a,M=t*Math.cos(v),T=Math.sqrt(t*t-M*M),_=0;g===0&&o===0?_=.5/e:g===n&&c===Math.PI&&(_=-.5/e);for(let b=0;b<=e;b++){let w=b/e,E=s+w*r;u.x=-T*Math.cos(E),u.y=M,u.z=T*Math.sin(E),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),m.push(w+_,1-S),y.push(l++)}h.push(y)}for(let g=0;g<n;g++)for(let y=0;y<e;y++){let S=h[g][y+1],v=h[g][y],M=h[g+1][y],T=h[g+1][y+1];(g!==0||o>0)&&d.push(S,v,T),(g!==n-1||c<Math.PI)&&d.push(v,M,T)}this.setIndex(d),this.setAttribute("position",new se(p,3)),this.setAttribute("normal",new se(x,3)),this.setAttribute("uv",new se(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Es=class i extends sn{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],u=[],f=new R,d=new R,p=new R;for(let x=0;x<=n;x++){let m=o+x/n*a;for(let g=0;g<=s;g++){let y=g/s*r;d.x=(t+e*Math.cos(m))*Math.cos(y),d.y=(t+e*Math.cos(m))*Math.sin(y),d.z=e*Math.sin(m),l.push(d.x,d.y,d.z),f.x=t*Math.cos(y),f.y=t*Math.sin(y),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(g/s),u.push(x/n)}}for(let x=1;x<=n;x++)for(let m=1;m<=s;m++){let g=(s+1)*x+m-1,y=(s+1)*(x-1)+m-1,S=(s+1)*(x-1)+m,v=(s+1)*x+m;c.push(g,y,v),c.push(y,S,v)}this.setIndex(c),this.setAttribute("position",new se(l,3)),this.setAttribute("normal",new se(h,3)),this.setAttribute("uv",new se(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Er(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(sg(s))s.isRenderTargetTexture?(qt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(sg(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Bn(i){let t={};for(let e=0;e<i.length;e++){let n=Er(i[e]);for(let s in n)t[s]=n[s]}return t}function sg(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Zv(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Zd(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:me.workingColorSpace}var ty={clone:Er,merge:Bn},Jv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Kv=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ti=class extends es{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Jv,this.fragmentShader=Kv,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Er(t.uniforms),this.uniformsGroups=Zv(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Wt().setHex(s.value);break;case"v2":this.uniforms[n].value=new tt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new R().fromArray(s.value);break;case"v4":this.uniforms[n].value=new qe().fromArray(s.value);break;case"m3":this.uniforms[n].value=new jt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Ht().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},eh=class extends Ti{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var yo=class extends es{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Wt(16777215),this.specular=new Wt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sc,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Si,this.combine=Za,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var ni=class extends es{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sc,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Si,this.combine=Za,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},nh=class extends es{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Fg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ih=class extends es{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function eo(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Tl(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Gs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},sh=class extends Gs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:hd,endingEnd:hd}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case ud:r=t,a=2*e-n;break;case fd:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case ud:o=t,c=2*n-e;break;case fd:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),x=p*p,m=x*p,g=-f*m+2*f*x-f*p,y=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*p+1,S=(-1-d)*m+(1.5+d)*x+.5*p,v=d*m-d*x;for(let M=0;M!==a;++M)r[M]=g*o[h+M]+y*o[l+M]+S*o[c+M]+v*o[u+M];return r}},rh=class extends Gs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(s-e),u=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*u+o[c+f]*h;return r}},oh=class extends Gs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ah=class extends Gs{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-e)/(s-e),x=1-p;for(let m=0;m!==a;++m)r[m]=o[l+m]*x+o[c+m]*p;return r}let f=a*2,d=t-1;for(let p=0;p!==a;++p){let x=o[l+p],m=o[c+p],g=d*f+p*2,y=u[g],S=u[g+1],v=t*f+p*2,M=h[v],T=h[v+1],_=Qv(n,e,y,M,s);r[p]=ey(_,x,S,T,m)}return r}};function ey(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function jv(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Qv(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=ey(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let c=jv(r,t,e,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var di=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=eo(e,this.TimeBufferType),this.values=eo(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:eo(t.times,Array),values:eo(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Tl(t.settings)&&(n.settings={inTangents:eo(t.settings.inTangents,Array),outTangents:eo(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new oh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new rh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new sh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new ah(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case pa:e=this.InterpolantFactoryMethodDiscrete;break;case zl:e=this.InterpolantFactoryMethodLinear;break;case Rl:e=this.InterpolantFactoryMethodSmooth;break;case ld:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return qt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return pa;case this.InterpolantFactoryMethodLinear:return zl;case this.InterpolantFactoryMethodSmooth:return Rl;case this.InterpolantFactoryMethodBezier:return ld}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Tl(this.settings)&&(rg(this.settings.inTangents,t),rg(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Tl(this.settings)&&(og(this.settings.inTangents,t),og(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Xt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Xt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){Xt("KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){Xt("KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&Qx(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){Xt("KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Rl,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)c=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let x=e[u+p];if(x!==e[f+p]||x!==e[d+p]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Tl(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function rg(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function og(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}di.prototype.ValueTypeName="";di.prototype.TimeBufferType=Float32Array;di.prototype.ValueBufferType=Float32Array;di.prototype.DefaultInterpolation=zl;var Ws=class extends di{constructor(t,e,n){super(t,e,n)}};Ws.prototype.ValueTypeName="bool";Ws.prototype.ValueBufferType=Array;Ws.prototype.DefaultInterpolation=pa;Ws.prototype.InterpolantFactoryMethodLinear=void 0;Ws.prototype.InterpolantFactoryMethodSmooth=void 0;var ch=class extends di{constructor(t,e,n,s){super(t,e,n,s)}};ch.prototype.ValueTypeName="color";var lh=class extends di{constructor(t,e,n,s){super(t,e,n,s)}};lh.prototype.ValueTypeName="number";var hh=class extends Gs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)hi.slerpFlat(r,0,o,l-a,o,l,c);return r}},Ha=class extends di{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new hh(this.times,this.values,this.getValueSize(),t)}};Ha.prototype.ValueTypeName="quaternion";Ha.prototype.InterpolantFactoryMethodSmooth=void 0;var Xs=class extends di{constructor(t,e,n){super(t,e,n)}};Xs.prototype.ValueTypeName="string";Xs.prototype.ValueBufferType=Array;Xs.prototype.DefaultInterpolation=pa;Xs.prototype.InterpolantFactoryMethodLinear=void 0;Xs.prototype.InterpolantFactoryMethodSmooth=void 0;var uh=class extends di{constructor(t,e,n,s){super(t,e,n,s)}};uh.prototype.ValueTypeName="vector";var fh=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],p=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},ny=new fh,dh=class{constructor(t){this.manager=t!==void 0?t:ny,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};dh.DEFAULT_MATERIAL_NAME="__DEFAULT";var _o=class extends $n{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Wt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Ga=class extends _o{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy($n.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Wt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},ad=new Ht,ag=new R,cg=new R,Wa=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new tt(512,512),this.mapType=ii,this.map=null,this.mapPass=null,this.matrix=new Ht,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new zs,this._frameExtents=new tt(1,1),this._viewportCount=1,this._viewports=[new qe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;ag.setFromMatrixPosition(t.matrixWorld),e.position.copy(ag),cg.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(cg),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){ad.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(ad,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===co||t.reversedDepth?e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),e.multiply(ad)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},El=new R,wl=new hi,Ji=new R,Xa=class extends $n{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ht,this.projectionMatrix=new Ht,this.projectionMatrixInverse=new Ht,this.coordinateSystem=vi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(El,wl,Ji),Ji.x===1&&Ji.y===1&&Ji.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(El,wl,Ji.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(El,wl,Ji),Ji.x===1&&Ji.y===1&&Ji.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(El,wl,Ji.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Bs=new R,lg=new tt,hg=new tt,On=class extends Xa{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Vl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Nf*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Vl*2*Math.atan(Math.tan(Nf*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Bs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Bs.x,Bs.y).multiplyScalar(-t/Bs.z),Bs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Bs.x,Bs.y).multiplyScalar(-t/Bs.z)}getViewSize(t,e){return this.getViewBounds(t,lg,hg),e.subVectors(hg,lg)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Nf*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var yd=class extends Wa{constructor(){super(new On(90,1,.5,500)),this.isPointLightShadow=!0}},qa=class extends _o{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new yd}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Ya=class extends Xa{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},_d=class extends Wa{constructor(){super(new Ya(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},$a=class extends _o{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy($n.DEFAULT_UP),this.updateMatrix(),this.target=new $n,this.shadow=new _d}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var no=-90,io=1,xo=class extends $n{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new On(no,io,t,e);s.layers=this.layers,this.add(s);let r=new On(no,io,t,e);r.layers=this.layers,this.add(r);let o=new On(no,io,t,e);o.layers=this.layers,this.add(o);let a=new On(no,io,t,e);a.layers=this.layers,this.add(a);let c=new On(no,io,t,e);c.layers=this.layers,this.add(c);let l=new On(no,io,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===vi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===co)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ph=class extends On{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Jd="\\[\\]\\.:\\/",tS=new RegExp("["+Jd+"]","g"),Kd="[^"+Jd+"]",eS="[^"+Jd.replace("\\.","")+"]",nS=/((?:WC+[\/:])*)/.source.replace("WC",Kd),iS=/(WCOD+)?/.source.replace("WCOD",eS),sS=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Kd),rS=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Kd),oS=new RegExp("^"+nS+iS+sS+rS+"$"),aS=["material","materials","bones","map"],Al=["__proto__","constructor","prototype"],xd=class{constructor(t,e,n){let s=n||Ke.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ke=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(tS,"")}static parseTrackName(t){let e=oS.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);aS.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){qt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Al.includes(n)||Al.includes(e.objectIndex)||Al.includes(s)||Al.includes(r)){Xt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){Xt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Xt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Xt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Xt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Xt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Xt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){Xt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;Xt("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Xt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Xt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){Xt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ke.Composite=xd;Ke.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ke.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ke.prototype.GetterByBindingType=[Ke.prototype._getValue_direct,Ke.prototype._getValue_array,Ke.prototype._getValue_arrayElement,Ke.prototype._getValue_toArray];Ke.prototype.SetterByBindingTypeAndVersioning=[[Ke.prototype._setValue_direct,Ke.prototype._setValue_direct_setNeedsUpdate,Ke.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ke.prototype._setValue_array,Ke.prototype._setValue_array_setNeedsUpdate,Ke.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ke.prototype._setValue_arrayElement,Ke.prototype._setValue_arrayElement_setNeedsUpdate,Ke.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ke.prototype._setValue_fromArray,Ke.prototype._setValue_fromArray_setNeedsUpdate,Ke.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Lw=new Float32Array(1);var vd=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};var ug=new R,Cl=new R,so=new R,ro=new R,cd=new R,cS=new R,lS=new R,Jn=class{constructor(t=new R,e=new R){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){ug.subVectors(t,this.start),Cl.subVectors(this.end,this.start);let n=Cl.dot(Cl);if(n===0)return 0;let r=Cl.dot(ug)/n;return e&&(r=Qt(r,0,1)),r}closestPointToPoint(t,e,n){let s=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(s).add(this.start)}distanceSqToLine3(t,e=cS,n=lS){let s=10000000000000001e-32,r,o,a=this.start,c=t.start,l=this.end,h=t.end;so.subVectors(l,a),ro.subVectors(h,c),cd.subVectors(a,c);let u=so.dot(so),f=ro.dot(ro),d=ro.dot(cd);if(u<=s&&f<=s)return e.copy(a),n.copy(c),e.distanceToSquared(n);if(u<=s)r=0,o=d/f,o=Qt(o,0,1);else{let p=so.dot(cd);if(f<=s)o=0,r=Qt(-p/u,0,1);else{let x=so.dot(ro),m=u*f-x*x;m!==0?r=Qt((x*d-p*f)/m,0,1):r=0,o=(x*r+d)/f,o<0?(o=0,r=Qt(-p/u,0,1)):o>1&&(o=1,r=Qt((x-p)/u,0,1))}}return e.copy(a).addScaledVector(so,r),n.copy(c).addScaledVector(ro,o),e.distanceToSquared(n)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function jd(i,t,e,n){let s=hS(n);switch(e){case zd:return i*t;case xh:return i*t/s.components*s.byteLength;case vh:return i*t/s.components*s.byteLength;case Ys:return i*t*2/s.components*s.byteLength;case Sh:return i*t*2/s.components*s.byteLength;case Vd:return i*t*3/s.components*s.byteLength;case zi:return i*t*4/s.components*s.byteLength;case Mh:return i*t*4/s.components*s.byteLength;case ja:case Qa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case tc:case ec:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Th:case wh:return Math.max(i,16)*Math.max(t,8)/4;case bh:case Eh:return Math.max(i,8)*Math.max(t,8)/2;case Ah:case Ch:case Ph:case Ih:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Rh:case nc:case Lh:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Dh:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Nh:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Uh:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Fh:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Oh:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case kh:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Bh:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case zh:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Vh:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Hh:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Gh:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Wh:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Xh:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case qh:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Yh:case $h:case Zh:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Jh:case Kh:return Math.ceil(i/4)*Math.ceil(t/4)*8;case ic:case jh:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function hS(i){switch(i){case ii:case Fd:return{byteLength:1,components:1};case Mo:case Od:case Bi:return{byteLength:2,components:1};case yh:case _h:return{byteLength:2,components:4};case ki:case gh:case pi:return{byteLength:4,components:1};case kd:case Bd:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?qt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Ty(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function uS(i){let t=new WeakMap;function e(c,l){let h=c.array,u=c.usage,f=h.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,h,u),c.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=i.HALF_FLOAT;else if(h instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:f}}function n(c,l,h){let u=l.array,f=l.updateRanges;if(i.bindBuffer(h,c),f.length===0)i.bufferSubData(h,0,u);else{f.sort(s);let d=0;for(let p=1;p<f.length;p++){let x=f[d],m=f[p];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++d,f[d]=m)}f.length=d+1;for(let p=0,x=f.length;p<x;p++){let m=f[p];i.bufferSubData(h,m.start*u.BYTES_PER_ELEMENT,u,m.start,m.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),t.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=t.get(c);l&&(i.deleteBuffer(l.buffer),t.delete(c))}function a(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let u=t.get(c);(!u||u.version<c.version)&&t.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let h=t.get(c);if(h===void 0)t.set(c,e(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,c,l),h.version=c.version}}return{get:r,remove:o,update:a}}var fS=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,dS=`#ifdef USE_ALPHAHASH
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
#endif`,pS=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,mS=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gS=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,yS=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,_S=`#ifdef USE_AOMAP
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
#endif`,xS=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,vS=`#ifdef USE_BATCHING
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
#endif`,SS=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,MS=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,bS=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,TS=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ES=`#ifdef USE_IRIDESCENCE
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
#endif`,wS=`#ifdef USE_BUMPMAP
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
#endif`,AS=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,CS=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,RS=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,PS=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,IS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,LS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,DS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,NS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,US=`#define PI 3.141592653589793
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
} // validated`,FS=`vec3 transformedNormal = objectNormal;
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
#endif`,OS=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,kS=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,BS=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,zS=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,VS="gl_FragColor = linearToOutputTexel( gl_FragColor );",HS=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,GS=`#ifdef USE_ENVMAP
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
#endif`,WS=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,XS=`#ifdef USE_ENVMAP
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
#endif`,qS=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,YS=`#ifdef USE_ENVMAP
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
#endif`,$S=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ZS=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,JS=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,KS=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jS=`#ifdef USE_GRADIENTMAP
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
}`,QS=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,tM=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,eM=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,nM=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,iM=`#ifdef USE_ANISOTROPY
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
#endif`,sM=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,rM=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,oM=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,aM=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,cM=`PhysicalMaterial material;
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
#endif`,lM=`uniform sampler2D dfgLUT;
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
}`,hM=`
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
#endif`,uM=`#if defined( RE_IndirectDiffuse )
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
#endif`,fM=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,dM=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,pM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,mM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gM=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yM=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,_M=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,xM=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,vM=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,SM=`#if defined( USE_POINTS_UV )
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
#endif`,MM=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,bM=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,TM=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,EM=`#if defined( USE_MORPHCOLORS )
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
#endif`,wM=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,AM=`#ifdef USE_MORPHTARGETS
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
#endif`,CM=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,RM=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,PM=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,IM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,LM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,DM=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,NM=`#ifdef USE_NORMALMAP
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
#endif`,UM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,FM=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,OM=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,kM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,BM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,zM=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,VM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,HM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,GM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,WM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,XM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,qM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,YM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,$M=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ZM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,JM=`float getShadowMask() {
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
}`,KM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,jM=`#ifdef USE_SKINNING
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
#endif`,QM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tb=`#ifdef USE_SKINNING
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
#endif`,eb=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,nb=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ib=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,sb=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,rb=`#ifdef USE_TRANSMISSION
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
#endif`,ob=`#ifdef USE_TRANSMISSION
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
#endif`,ab=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,lb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hb=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ub=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,fb=`uniform sampler2D t2D;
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
}`,db=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,pb=`uniform float backgroundBlurriness;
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
}`,mb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yb=`#include <common>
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
}`,_b=`#if DEPTH_PACKING == 3200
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
}`,xb=`#define DISTANCE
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
}`,vb=`#define DISTANCE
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
}`,Sb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Mb=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bb=`uniform float scale;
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
}`,Tb=`uniform vec3 diffuse;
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
}`,Eb=`#include <common>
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
}`,wb=`uniform vec3 diffuse;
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
}`,Ab=`#define LAMBERT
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
}`,Cb=`#define LAMBERT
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
}`,Rb=`#define MATCAP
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
}`,Pb=`#define MATCAP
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
}`,Ib=`#define NORMAL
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
}`,Lb=`#define NORMAL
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
}`,Db=`#define PHONG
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
}`,Nb=`#define PHONG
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
}`,Ub=`#define STANDARD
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
}`,Fb=`#define STANDARD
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
}`,Ob=`#define TOON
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
}`,kb=`#define TOON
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
}`,Bb=`uniform float size;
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
}`,zb=`uniform vec3 diffuse;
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
}`,Vb=`#include <common>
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
}`,Hb=`uniform vec3 color;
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
}`,Gb=`uniform float rotation;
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
}`,Wb=`uniform vec3 diffuse;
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
}`,oe={alphahash_fragment:fS,alphahash_pars_fragment:dS,alphamap_fragment:pS,alphamap_pars_fragment:mS,alphatest_fragment:gS,alphatest_pars_fragment:yS,aomap_fragment:_S,aomap_pars_fragment:xS,batching_pars_vertex:vS,batching_vertex:SS,begin_vertex:MS,beginnormal_vertex:bS,bsdfs:TS,iridescence_fragment:ES,bumpmap_pars_fragment:wS,clipping_planes_fragment:AS,clipping_planes_pars_fragment:CS,clipping_planes_pars_vertex:RS,clipping_planes_vertex:PS,color_fragment:IS,color_pars_fragment:LS,color_pars_vertex:DS,color_vertex:NS,common:US,defaultnormal_vertex:FS,displacementmap_pars_vertex:OS,displacementmap_vertex:kS,emissivemap_fragment:BS,emissivemap_pars_fragment:zS,colorspace_fragment:VS,colorspace_pars_fragment:HS,envmap_fragment:GS,envmap_common_pars_fragment:WS,envmap_pars_fragment:XS,envmap_pars_vertex:qS,envmap_physical_pars_fragment:iM,envmap_vertex:YS,fog_vertex:$S,fog_pars_vertex:ZS,fog_fragment:JS,fog_pars_fragment:KS,gradientmap_pars_fragment:jS,lightmap_pars_fragment:QS,lights_lambert_fragment:tM,lights_lambert_pars_fragment:eM,lights_pars_begin:nM,lights_toon_fragment:sM,lights_toon_pars_fragment:rM,lights_phong_fragment:oM,lights_phong_pars_fragment:aM,lights_physical_fragment:cM,lights_physical_pars_fragment:lM,lights_fragment_begin:hM,lights_fragment_maps:uM,lights_fragment_end:fM,lightprobes_pars_fragment:dM,logdepthbuf_fragment:pM,logdepthbuf_pars_fragment:mM,logdepthbuf_pars_vertex:gM,logdepthbuf_vertex:yM,map_fragment:_M,map_pars_fragment:xM,map_particle_fragment:vM,map_particle_pars_fragment:SM,metalnessmap_fragment:MM,metalnessmap_pars_fragment:bM,morphinstance_vertex:TM,morphcolor_vertex:EM,morphnormal_vertex:wM,morphtarget_pars_vertex:AM,morphtarget_vertex:CM,normal_fragment_begin:RM,normal_fragment_maps:PM,normal_pars_fragment:IM,normal_pars_vertex:LM,normal_vertex:DM,normalmap_pars_fragment:NM,clearcoat_normal_fragment_begin:UM,clearcoat_normal_fragment_maps:FM,clearcoat_pars_fragment:OM,iridescence_pars_fragment:kM,opaque_fragment:BM,packing:zM,premultiplied_alpha_fragment:VM,project_vertex:HM,dithering_fragment:GM,dithering_pars_fragment:WM,roughnessmap_fragment:XM,roughnessmap_pars_fragment:qM,shadowmap_pars_fragment:YM,shadowmap_pars_vertex:$M,shadowmap_vertex:ZM,shadowmask_pars_fragment:JM,skinbase_vertex:KM,skinning_pars_vertex:jM,skinning_vertex:QM,skinnormal_vertex:tb,specularmap_fragment:eb,specularmap_pars_fragment:nb,tonemapping_fragment:ib,tonemapping_pars_fragment:sb,transmission_fragment:rb,transmission_pars_fragment:ob,uv_pars_fragment:ab,uv_pars_vertex:cb,uv_vertex:lb,worldpos_vertex:hb,background_vert:ub,background_frag:fb,backgroundCube_vert:db,backgroundCube_frag:pb,cube_vert:mb,cube_frag:gb,depth_vert:yb,depth_frag:_b,distance_vert:xb,distance_frag:vb,equirect_vert:Sb,equirect_frag:Mb,linedashed_vert:bb,linedashed_frag:Tb,meshbasic_vert:Eb,meshbasic_frag:wb,meshlambert_vert:Ab,meshlambert_frag:Cb,meshmatcap_vert:Rb,meshmatcap_frag:Pb,meshnormal_vert:Ib,meshnormal_frag:Lb,meshphong_vert:Db,meshphong_frag:Nb,meshphysical_vert:Ub,meshphysical_frag:Fb,meshtoon_vert:Ob,meshtoon_frag:kb,points_vert:Bb,points_frag:zb,shadow_vert:Vb,shadow_frag:Hb,sprite_vert:Gb,sprite_frag:Wb},ac=class extends ui{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Aa(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Mi(5,5,5),r=new Ti({name:"CubemapFromEquirect",uniforms:Er(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Mn,blending:Sr});r.uniforms.tEquirect.value=e;let o=new Ye(s,r),a=e.minFilter;return e.minFilter===br&&(e.minFilter=qn),new xo(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},iu=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new xo(1,10,null),this._boxMesh=new Ye(new Mi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===ws||t.mapping===qs?(this._cubemapMaterial===null&&(this._cubemapMaterial=sy(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=iy(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=sy(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=iy(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function su(i,t,e){return new ac(i,{minFilter:br,generateMipmaps:t,type:Bi,colorSpace:ma,depthBuffer:e})}function Eo(i,t,e){return new Ti({name:i,uniforms:t,vertexShader:oe.cube_vert,fragmentShader:e,side:Mn,blending:Sr,depthTest:!1,depthWrite:!1})}function iy(i){return Eo(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function sy(i){return Eo(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Xb=256,ry=256,qb=512,ep=class{constructor(t){this._cubeMapGenerator=new iu(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(tu(6/r),16),Xb),a=Math.min(2*o,ry),c=2/a,l=2/o,h=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=su(o,!1,!1),n.texture.minFilter=qn);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Yb());let f=this._blurMaterial.uniforms;return f.envMap.value=u.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(u.width/a),f.sourceSize.value=a,f.radius.value=o>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===ws||t.mapping===qs?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(tu(s),ry),qb);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=su(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Yb(){return Eo("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Et={common:{diffuse:{value:new Wt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new jt}},envmap:{envMap:{value:null},envMapRotation:{value:new jt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new jt},normalScale:{value:new tt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Wt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Wt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0},uvTransform:{value:new jt}},sprite:{diffuse:{value:new Wt(16777215)},opacity:{value:1},center:{value:new tt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}}},rs={basic:{uniforms:Bn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:oe.meshbasic_vert,fragmentShader:oe.meshbasic_frag},lambert:{uniforms:Bn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Wt(0)},envMapIntensity:{value:1}}]),vertexShader:oe.meshlambert_vert,fragmentShader:oe.meshlambert_frag},phong:{uniforms:Bn([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new Wt(0)},specular:{value:new Wt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:oe.meshphong_vert,fragmentShader:oe.meshphong_frag},standard:{uniforms:Bn([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new Wt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag},toon:{uniforms:Bn([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new Wt(0)}}]),vertexShader:oe.meshtoon_vert,fragmentShader:oe.meshtoon_frag},matcap:{uniforms:Bn([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:oe.meshmatcap_vert,fragmentShader:oe.meshmatcap_frag},points:{uniforms:Bn([Et.points,Et.fog]),vertexShader:oe.points_vert,fragmentShader:oe.points_frag},dashed:{uniforms:Bn([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:oe.linedashed_vert,fragmentShader:oe.linedashed_frag},depth:{uniforms:Bn([Et.common,Et.displacementmap]),vertexShader:oe.depth_vert,fragmentShader:oe.depth_frag},normal:{uniforms:Bn([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:oe.meshnormal_vert,fragmentShader:oe.meshnormal_frag},sprite:{uniforms:Bn([Et.sprite,Et.fog]),vertexShader:oe.sprite_vert,fragmentShader:oe.sprite_frag},background:{uniforms:{uvTransform:{value:new jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:oe.background_vert,fragmentShader:oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new jt}},vertexShader:oe.backgroundCube_vert,fragmentShader:oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:oe.cube_vert,fragmentShader:oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:oe.equirect_vert,fragmentShader:oe.equirect_frag},distance:{uniforms:Bn([Et.common,Et.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:oe.distance_vert,fragmentShader:oe.distance_frag},shadow:{uniforms:Bn([Et.lights,Et.fog,{color:{value:new Wt(0)},opacity:{value:1}}]),vertexShader:oe.shadow_vert,fragmentShader:oe.shadow_frag}};rs.physical={uniforms:Bn([rs.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new jt},clearcoatNormalScale:{value:new tt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new jt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new jt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new jt},sheen:{value:0},sheenColor:{value:new Wt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new jt},transmissionSamplerSize:{value:new tt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new jt},attenuationDistance:{value:0},attenuationColor:{value:new Wt(0)},specularColor:{value:new Wt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new jt},anisotropyVector:{value:new tt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new jt}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag};var eu={r:0,b:0,g:0},$b=new Ht,Ey=new jt;Ey.set(-1,0,0,0,1,0,0,0,1);function Zb(i,t,e,n,s,r){let o=new Wt(0),a=s===!0?0:1,c,l,h=null,u=0,f=null,d=new WeakMap,p=null;function x(M){let T=M.isScene===!0?M.background:null;if(T&&T.isTexture){let _=T.mapping;(_===ws||_===qs||_===Ja||_===Ka)&&M.backgroundBlurriness>0&&T.isPMREMTexture===!1?T=m(M):T=t.get(T)}return T}function m(M){let T=M.background,_=d.get(M);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},d.set(M,_));let b=M.backgroundBlurriness;if(_.texture!==T||_.version!==T.pmremVersion||_.blurriness!==b){let w=T.image;if(!(w&&(T.isCubeTexture===!0?w.length===6&&w.includes(void 0)===!1:w.height>0)))return null;p===null&&(p=new ep(i)),_.renderTarget=p.fromTexture(T,b,_.renderTarget),_.texture!==T&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),T.addEventListener("dispose",_.onTextureDispose),_.texture=T),_.version=T.pmremVersion,_.blurriness=b}return _.renderTarget.texture}function g(M){let T=!1,_=x(M);_===null?S(o,a):_&&_.isColor&&(S(_,1),T=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||T)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(M,T){let _=x(T);_&&_.isCubeTexture?(l===void 0&&(l=new Ye(new Mi(1,1,1),new Ti({name:"BackgroundCubeMaterial",uniforms:Er(rs.backgroundCube.uniforms),vertexShader:rs.backgroundCube.vertexShader,fragmentShader:rs.backgroundCube.fragmentShader,side:Mn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(b,w,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=_,l.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4($b.makeRotationFromEuler(T.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Ey),l.material.toneMapped=me.getTransfer(_.colorSpace)!==Ae,(h!==_||u!==_.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,f=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new Ye(new bi(2,2),new Ti({name:"BackgroundMaterial",uniforms:Er(rs.background.uniforms),vertexShader:rs.background.vertexShader,fragmentShader:rs.background.fragmentShader,side:Oi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.toneMapped=me.getTransfer(_.colorSpace)!==Ae,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,f=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function S(M,T){M.getRGB(eu,Zd(i)),e.buffers.color.setClear(eu.r,eu.g,eu.b,T,r)}function v(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(M,T=1){o.set(M),a=T,S(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(M){a=M,S(o,a)},render:g,addToRenderList:y,dispose:v}}function Jb(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(I,P,D,U,N){let B=!1,z=u(I,U,D,P);r!==z&&(r=z,l(r.object)),B=d(I,U,D,N),B&&p(I,U,D,N),N!==null&&t.update(N,i.ELEMENT_ARRAY_BUFFER),(B||o)&&(o=!1,v(I,P,D,U),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function c(){return i.createVertexArray()}function l(I){return i.bindVertexArray(I)}function h(I){return i.deleteVertexArray(I)}function u(I,P,D,U){let N=U.wireframe===!0,B=n[P.id];B===void 0&&(B={},n[P.id]=B);let z=I.isInstancedMesh===!0?I.id:0,Z=B[z];Z===void 0&&(Z={},B[z]=Z);let W=Z[D.id];W===void 0&&(W={},Z[D.id]=W);let q=W[N];return q===void 0&&(q=f(c()),W[N]=q),q}function f(I){let P=[],D=[],U=[];for(let N=0;N<e;N++)P[N]=0,D[N]=0,U[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:D,attributeDivisors:U,object:I,attributes:{},index:null}}function d(I,P,D,U){let N=r.attributes,B=P.attributes,z=0,Z=D.getAttributes();for(let W in Z)if(Z[W].location>=0){let ot=N[W],Mt=B[W];if(Mt===void 0&&(W==="instanceMatrix"&&I.instanceMatrix&&(Mt=I.instanceMatrix),W==="instanceColor"&&I.instanceColor&&(Mt=I.instanceColor)),ot===void 0||ot.attribute!==Mt||Mt&&ot.data!==Mt.data)return!0;z++}return r.attributesNum!==z||r.index!==U}function p(I,P,D,U){let N={},B=P.attributes,z=0,Z=D.getAttributes();for(let W in Z)if(Z[W].location>=0){let ot=B[W];ot===void 0&&(W==="instanceMatrix"&&I.instanceMatrix&&(ot=I.instanceMatrix),W==="instanceColor"&&I.instanceColor&&(ot=I.instanceColor));let Mt={};Mt.attribute=ot,ot&&ot.data&&(Mt.data=ot.data),N[W]=Mt,z++}r.attributes=N,r.attributesNum=z,r.index=U}function x(){let I=r.newAttributes;for(let P=0,D=I.length;P<D;P++)I[P]=0}function m(I){g(I,0)}function g(I,P){let D=r.newAttributes,U=r.enabledAttributes,N=r.attributeDivisors;D[I]=1,U[I]===0&&(i.enableVertexAttribArray(I),U[I]=1),N[I]!==P&&(i.vertexAttribDivisor(I,P),N[I]=P)}function y(){let I=r.newAttributes,P=r.enabledAttributes;for(let D=0,U=P.length;D<U;D++)P[D]!==I[D]&&(i.disableVertexAttribArray(D),P[D]=0)}function S(I,P,D,U,N,B,z){z===!0?i.vertexAttribIPointer(I,P,D,N,B):i.vertexAttribPointer(I,P,D,U,N,B)}function v(I,P,D,U){x();let N=U.attributes,B=D.getAttributes(),z=P.defaultAttributeValues;for(let Z in B){let W=B[Z];if(W.location>=0){let q=N[Z];if(q===void 0&&(Z==="instanceMatrix"&&I.instanceMatrix&&(q=I.instanceMatrix),Z==="instanceColor"&&I.instanceColor&&(q=I.instanceColor)),q!==void 0){let ot=q.normalized,Mt=q.itemSize,Vt=t.get(q);if(Vt===void 0)continue;let Y=Vt.buffer,ct=Vt.type,At=Vt.bytesPerElement,Ft=ct===i.INT||ct===i.UNSIGNED_INT||q.gpuType===gh;if(q.isInterleavedBufferAttribute){let vt=q.data,Ot=vt.isInterleavedBuffer===!0?vt.stride:vt.itemSize,Be=q.offset;if(vt.isInstancedInterleavedBuffer||vt.isInstancedBufferAttribute){for(let Bt=0;Bt<W.locationSize;Bt++)g(W.location+Bt,vt.meshPerAttribute);I.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=vt.meshPerAttribute*vt.count)}else for(let Bt=0;Bt<W.locationSize;Bt++)m(W.location+Bt);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let Bt=0;Bt<W.locationSize;Bt++)S(W.location+Bt,Mt/W.locationSize,ct,ot,Ot*At,(Be+Mt/W.locationSize*Bt)*At,Ft)}else{if(q.isInstancedBufferAttribute){for(let vt=0;vt<W.locationSize;vt++)g(W.location+vt,q.meshPerAttribute);I.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let vt=0;vt<W.locationSize;vt++)m(W.location+vt);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let vt=0;vt<W.locationSize;vt++)S(W.location+vt,Mt/W.locationSize,ct,ot,Mt*At,Mt/W.locationSize*vt*At,Ft)}}else if(z!==void 0){let ot=z[Z];if(ot!==void 0)switch(ot.length){case 2:i.vertexAttrib2fv(W.location,ot);break;case 3:i.vertexAttrib3fv(W.location,ot);break;case 4:i.vertexAttrib4fv(W.location,ot);break;default:i.vertexAttrib1fv(W.location,ot)}}}}y()}function M(){w();for(let I in n){let P=n[I];for(let D in P){let U=P[D];for(let N in U){let B=U[N];for(let z in B)h(B[z].object),delete B[z];delete U[N]}}delete n[I]}}function T(I){if(n[I.id]===void 0)return;let P=n[I.id];for(let D in P){let U=P[D];for(let N in U){let B=U[N];for(let z in B)h(B[z].object),delete B[z];delete U[N]}}delete n[I.id]}function _(I){for(let P in n){let D=n[P];for(let U in D){let N=D[U];if(N[I.id]===void 0)continue;let B=N[I.id];for(let z in B)h(B[z].object),delete B[z];delete N[I.id]}}}function b(I){for(let P in n){let D=n[P],U=I.isInstancedMesh===!0?I.id:0,N=D[U];if(N!==void 0){for(let B in N){let z=N[B];for(let Z in z)h(z[Z].object),delete z[Z];delete N[B]}delete D[U],Object.keys(D).length===0&&delete n[P]}}}function w(){E(),o=!0,r!==s&&(r=s,l(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:w,resetDefaultState:E,dispose:M,releaseStatesOfGeometry:T,releaseStatesOfObject:b,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function Kb(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function o(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),e.update(l,n,h))}function a(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let f=0;for(let d=0;d<h;d++)f+=l[d];e.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function jb(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==zi&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let b=_===Bi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==ii&&_!==pi&&!b&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(qt("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&qt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&qt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),M=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:v,maxSamples:M,samples:T}}function Qb(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Xn,a=new jt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,g=i.get(u);if(!s||p===null||p.length===0||r&&!m)r?h(null):l();else{let y=r?0:n,S=y*4,v=g.clippingState||null;c.value=v,v=h(p,f,S,d);for(let M=0;M!==S;++M)v[M]=e[M];g.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,p){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=c.value,p!==!0||m===null){let g=d+x*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,v=d;S!==x;++S,v+=4)o.copy(u[S]).applyMatrix4(y,a),o.normal.toArray(m,v),m[v+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}var oy=256,t1=3,e1=20,wy=256,Ay=16,n1=3,i1=new R,s1=new Wt,ru=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new iu(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=i1}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=c.autoClear,f=c.autoClearColor,d=c.autoClearDepth,p=c.autoClearStencil,x=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(t.background=c.getClearColor(s1));let m=new xo(n,s,h);return m.position.copy(a),m.update(c,t),c.autoClear=u,c.autoClearColor=f,c.autoClearDepth=d,c.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(oy,tu(t))}_fromTexture(t,e){t.mapping===ws||t.mapping===qs?this._setSize(t.image.length===0?oy:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=su(t,!1,!1),n=Math.log2(t)-t1;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=su(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=r1(),this._integrationMaterial=o1());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Ay);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-n1)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let c=a>0?Math.log2(e)+.5*Math.log2(6/(wy*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=a1());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function r1(){return Eo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${wy}u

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
	`)}function o1(){return Eo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ay}},`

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
	`)}function a1(){return Eo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${e1}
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
	`)}function c1(i){let t=new WeakMap,e=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Ja||d===Ka)if(t.has(f)){let p=t.get(f).texture;return a(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let x=new ac(p.height);return x.fromEquirectangularTexture(i,f),t.set(f,x),f.addEventListener("dispose",l),a(x.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===Ja||d===Ka,x=d===ws||d===qs;if(p||x){let m=e.get(f),g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return n===null&&(n=new ru(i)),m=p?n.fromEquirectangular(f,m):n.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{let y=f.image;return p&&y&&y.height>0||x&&y&&c(y)?(n===null&&(n=new ru(i)),m=p?n.fromEquirectangular(f):n.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function a(f,d){return d===Ja?f.mapping=ws:d===Ka&&(f.mapping=qs),f}function c(f){let d=0,p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function l(f){let d=f.target;d.removeEventListener("dispose",l);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function l1(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&ji("WebGLRenderer: "+n+" extension not supported."),s}}}function h1(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function h(p){let x=p.attributes;for(let m in x)t.update(x[m],i.ARRAY_BUFFER)}function u(p){let x=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let y=x!==null?x.count:m.count-1,S=m.count>=65535?ba:Ma,v=new S(Math.ceil(y/3)*6,1),M=v.array;if(x!==null){let _=x.array;g=x.version;for(let b=0,w=0;b<y;b+=3){let E=_[b+0],I=_[b+1],P=_[b+2];M[w++]=E,M[w++]=I,M[w++]=I,M[w++]=P,M[w++]=P,M[w++]=E}}else{g=m.version;for(let _=0,b=0;_<y;_+=3){let w=_+0,E=_+1,I=_+2;M[b++]=w,M[b++]=E,M[b++]=E,M[b++]=I,M[b++]=I,M[b++]=w}}v.version=g;let T=r.get(p);T&&t.remove(T),r.set(p,v)}function f(p){let x=r.get(p);if(x){let m=p.index;m!==null&&x.version<m.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in s){let x=s[p].deref();x!==void 0&&c(x)}}return{get:l,update:h,getWireframeAttribute:f,dispose:d}}function u1(i,t,e){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function c(u,f){i.drawElements(n,f,r,u*o),e.update(f,n,1)}function l(u,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,u*o,d),e.update(f,n,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,d);let x=0;for(let m=0;m<d;m++)x+=f[m];e.update(x,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function f1(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:Xt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function d1(i,t,e){let n=new WeakMap,s=new qe;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let w=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],S=0;d===!0&&(S=1),p===!0&&(S=2),x===!0&&(S=3);let v=a.attributes.position.count*S,M=1;v>t.maxTextureSize&&(M=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let T=new Float32Array(v*M*4*u),_=new _a(T,v,M,u);_.type=pi,_.needsUpdate=!0;let b=S*4;for(let E=0;E<u;E++){let I=m[E],P=g[E],D=y[E],U=v*M*4*E;for(let N=0;N<I.count;N++){let B=N*b;d===!0&&(s.fromBufferAttribute(I,N),T[U+B+0]=s.x,T[U+B+1]=s.y,T[U+B+2]=s.z,T[U+B+3]=0),p===!0&&(s.fromBufferAttribute(P,N),T[U+B+4]=s.x,T[U+B+5]=s.y,T[U+B+6]=s.z,T[U+B+7]=0),x===!0&&(s.fromBufferAttribute(D,N),T[U+B+8]=s.x,T[U+B+9]=s.y,T[U+B+10]=s.z,T[U+B+11]=D.itemSize===4?s.w:1)}}f={count:u,texture:_,size:new tt(v,M)},n.set(a,f),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let p=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",p),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function p1(i,t,e,n,s){let r=new WeakMap;function o(l){let h=s.render.frame,u=l.geometry,f=t.get(l,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function a(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var m1={[Ad]:"LINEAR_TONE_MAPPING",[Cd]:"REINHARD_TONE_MAPPING",[Rd]:"CINEON_TONE_MAPPING",[Pd]:"ACES_FILMIC_TONE_MAPPING",[Ld]:"AGX_TONE_MAPPING",[Dd]:"NEUTRAL_TONE_MAPPING",[Id]:"CUSTOM_TONE_MAPPING"};function g1(i,t,e,n,s,r){let o=new ui(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,h=new sn;h.setAttribute("position",new se([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new se([0,2,0,0,2,0],2));let u=new eh({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Ye(h,u),d=new Ya(-1,1,1,-1,0,1),p=null,x=null,m=!1,g,y=null,S=[],v=!1,M=performance.now();this.setSize=function(T,_){o.setSize(T,_),a!==null&&a.setSize(T,_),c!==null&&c.setSize(T,_);for(let b=0;b<S.length;b++){let w=S[b];w.setSize&&w.setSize(T,_)}},this.setEffects=function(T){S=T,v=S.length>0&&S[0].isRenderPass===!0;let _=o.width,b=o.height;S.length>0&&a===null&&(a=new ui(_,b,{type:Bi,depthBuffer:!1,stencilBuffer:!1}),c=new ui(_,b,{type:Bi,depthBuffer:!1,stencilBuffer:!1}));let w=s===!0&&S.some(E=>E.needsDepthTexture===!0);w!==(o.depthTexture!==null)&&(w===!0&&l===null&&(l=new bs(_,b),r===!0&&(l.format=is,l.type=Tr)),o.dispose(),o.depthTexture=w?l:null,o.resolveDepthBuffer=w,o.storeMultisampledDepthBuffer=w);for(let E=0;E<S.length;E++){let I=S[E];I.setSize&&I.setSize(_,b),w&&I.needsDepthTexture===!0&&I.setDepthTexture&&I.setDepthTexture(l)}},this.begin=function(T,_){if(m||T.toneMapping===Ei&&S.length===0)return!1;if(y=_,_!==null){let b=_.width,w=_.height;(o.width!==b||o.height!==w)&&this.setSize(b,w)}return v===!1&&T.setRenderTarget(o),g=T.toneMapping,T.toneMapping=Ei,!0},this.hasRenderPass=function(){return v},this.end=function(T){T.toneMapping=g,m=!0;let _=performance.now(),b=(_-M)/1e3;M=_;let w=o,E=a;for(let I=0;I<S.length;I++){let P=S[I];P.enabled!==!1&&(P.render(T,E,w,b),P.needsSwap!==!1&&(w=E,E=E===a?c:a))}if(p!==T.outputColorSpace||x!==T.toneMapping){p=T.outputColorSpace,x=T.toneMapping,u.defines={},me.getTransfer(p)===Ae&&(u.defines.SRGB_TRANSFER="");let I=m1[x];I&&(u.defines[I]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=w.texture,T.setRenderTarget(y),T.render(f,d),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Cy=new Yn,Ry=new bs(1,1),Py=new Ra(1),Iy=new _a,Ly=new Wl,Dy=new Aa,ay=[],cy=[],ly=new Float32Array(16),hy=new Float32Array(9),uy=new Float32Array(4);function wo(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=ay[s];if(r===void 0&&(r=new Float32Array(s),ay[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function bn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Tn(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function cu(i,t){let e=cy[t];e===void 0&&(e=new Int32Array(t),cy[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function y1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function _1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(bn(e,t))return;i.uniform2fv(this.addr,t),Tn(e,t)}}function x1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(bn(e,t))return;i.uniform3fv(this.addr,t),Tn(e,t)}}function v1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(bn(e,t))return;i.uniform4fv(this.addr,t),Tn(e,t)}}function S1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(bn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Tn(e,t)}else{if(bn(e,n))return;uy.set(n),i.uniformMatrix2fv(this.addr,!1,uy),Tn(e,n)}}function M1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(bn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Tn(e,t)}else{if(bn(e,n))return;hy.set(n),i.uniformMatrix3fv(this.addr,!1,hy),Tn(e,n)}}function b1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(bn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Tn(e,t)}else{if(bn(e,n))return;ly.set(n),i.uniformMatrix4fv(this.addr,!1,ly),Tn(e,n)}}function T1(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function E1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(bn(e,t))return;i.uniform2iv(this.addr,t),Tn(e,t)}}function w1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(bn(e,t))return;i.uniform3iv(this.addr,t),Tn(e,t)}}function A1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(bn(e,t))return;i.uniform4iv(this.addr,t),Tn(e,t)}}function C1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function R1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(bn(e,t))return;i.uniform2uiv(this.addr,t),Tn(e,t)}}function P1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(bn(e,t))return;i.uniform3uiv(this.addr,t),Tn(e,t)}}function I1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(bn(e,t))return;i.uniform4uiv(this.addr,t),Tn(e,t)}}function lu(i){return i.version===0&&(i.compareFunction=Wd,i.needsUpdate=!0),i}function L1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=lu(Ry):r=Cy,e.setTexture2D(t||r,s)}function D1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Ly,s)}function N1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=lu(Py):r=Dy,e.setTextureCube(t||r,s)}function U1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Iy,s)}function F1(i){switch(i){case 5126:return y1;case 35664:return _1;case 35665:return x1;case 35666:return v1;case 35674:return S1;case 35675:return M1;case 35676:return b1;case 5124:case 35670:return T1;case 35667:case 35671:return E1;case 35668:case 35672:return w1;case 35669:case 35673:return A1;case 5125:return C1;case 36294:return R1;case 36295:return P1;case 36296:return I1;case 35678:case 36198:case 36298:case 36306:case 35682:return L1;case 35679:case 36299:case 36307:return D1;case 35680:case 36300:case 36308:case 36293:return N1;case 36289:case 36303:case 36311:case 36292:return U1}}function O1(i,t){i.uniform1fv(this.addr,t)}function k1(i,t){let e=wo(t,this.size,2);i.uniform2fv(this.addr,e)}function B1(i,t){let e=wo(t,this.size,3);i.uniform3fv(this.addr,e)}function z1(i,t){let e=wo(t,this.size,4);i.uniform4fv(this.addr,e)}function V1(i,t){let e=wo(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function H1(i,t){let e=wo(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function G1(i,t){let e=wo(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function W1(i,t){i.uniform1iv(this.addr,t)}function X1(i,t){i.uniform2iv(this.addr,t)}function q1(i,t){i.uniform3iv(this.addr,t)}function Y1(i,t){i.uniform4iv(this.addr,t)}function $1(i,t){i.uniform1uiv(this.addr,t)}function Z1(i,t){i.uniform2uiv(this.addr,t)}function J1(i,t){i.uniform3uiv(this.addr,t)}function K1(i,t){i.uniform4uiv(this.addr,t)}function j1(i,t,e){let n=this.cache,s=t.length,r=cu(e,s);bn(n,r)||(i.uniform1iv(this.addr,r),Tn(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=lu(Ry):o=Cy;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function Q1(i,t,e){let n=this.cache,s=t.length,r=cu(e,s);bn(n,r)||(i.uniform1iv(this.addr,r),Tn(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Ly,r[o])}function tT(i,t,e){let n=this.cache,s=t.length,r=cu(e,s);bn(n,r)||(i.uniform1iv(this.addr,r),Tn(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=lu(Py):o=Dy;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function eT(i,t,e){let n=this.cache,s=t.length,r=cu(e,s);bn(n,r)||(i.uniform1iv(this.addr,r),Tn(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Iy,r[o])}function nT(i){switch(i){case 5126:return O1;case 35664:return k1;case 35665:return B1;case 35666:return z1;case 35674:return V1;case 35675:return H1;case 35676:return G1;case 5124:case 35670:return W1;case 35667:case 35671:return X1;case 35668:case 35672:return q1;case 35669:case 35673:return Y1;case 5125:return $1;case 36294:return Z1;case 36295:return J1;case 36296:return K1;case 35678:case 36198:case 36298:case 36306:case 35682:return j1;case 35679:case 36299:case 36307:return Q1;case 35680:case 36300:case 36308:case 36293:return tT;case 36289:case 36303:case 36311:case 36292:return eT}}var np=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=F1(e.type)}},ip=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=nT(e.type)}},sp=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Qd=/(\w+)(\])?(\[|\.)?/g;function fy(i,t){i.seq.push(t),i.map[t.id]=t}function iT(i,t,e){let n=i.name,s=n.length;for(Qd.lastIndex=0;;){let r=Qd.exec(n),o=Qd.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){fy(e,l===void 0?new np(a,i,t):new ip(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new sp(a),fy(e,u)),e=u}}}var To=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),c=t.getUniformLocation(e,a.name);iT(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function dy(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var sT=37297,rT=0;function oT(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var py=new jt;function aT(i){me._getMatrix(py,me.workingColorSpace,i);let t=`mat3( ${py.elements.map(e=>e.toFixed(4))} )`;switch(me.getTransfer(i)){case ga:return[t,"LinearTransferOETF"];case Ae:return[t,"sRGBTransferOETF"];default:return qt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function my(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+oT(i.getShaderSource(t),a)}else return r}function cT(i,t){let e=aT(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var lT={[Ad]:"Linear",[Cd]:"Reinhard",[Rd]:"Cineon",[Pd]:"ACESFilmic",[Ld]:"AgX",[Dd]:"Neutral",[Id]:"Custom"};function hT(i,t){let e=lT[t];return e===void 0?(qt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var nu=new R;function uT(){me.getLuminanceCoefficients(nu);let i=nu.x.toFixed(4),t=nu.y.toFixed(4),e=nu.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function fT(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(oc).join(`
`)}function dT(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function pT(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function oc(i){return i!==""}function gy(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function yy(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var mT=/^[ \t]*#include +<([\w\d./]+)>/gm;function rp(i){return i.replace(mT,gT)}function gT(i,t){let e=oe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return rp(e)}var yT=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _y(i){return i.replace(yT,_T)}function _T(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function xy(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}var xT={[vr]:"SHADOWMAP_TYPE_PCF",[vo]:"SHADOWMAP_TYPE_VSM"};function vT(i){return xT[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var ST={[qs]:"ENVMAP_MODE_REFRACTION"};function MT(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":ST[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var bT={[Za]:"ENVMAP_BLENDING_MULTIPLY",[Dg]:"ENVMAP_BLENDING_MIX",[Ng]:"ENVMAP_BLENDING_ADD"};function TT(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":bT[i.combine]||"ENVMAP_BLENDING_NONE"}function ET(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=vT(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=MT(e),u=TT(e),f=fT(e),d=dT(r),p=s.createProgram(),x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(oc).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(oc).join(`
`),m.length>0&&(m+=`
`)):(x=[xy(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(oc).join(`
`),m=[xy(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ei?"#define TONE_MAPPING":"",e.toneMapping!==Ei?oe.tonemapping_pars_fragment:"",e.toneMapping!==Ei?hT("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",oe.colorspace_pars_fragment,cT("linearToOutputTexel",e.outputColorSpace),uT(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(oc).join(`
`)),o=rp(o),o=gy(o,e),o=yy(o,e),a=rp(a),a=gy(a,e),a=yy(a,e),o=_y(o),a=_y(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Xd?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Xd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=g+x+o,S=g+m+a,v=dy(s,s.VERTEX_SHADER,y),M=dy(s,s.FRAGMENT_SHADER,S);s.attachShader(p,v),s.attachShader(p,M),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function T(E){if(i.debug.checkShaderErrors){let I=s.getProgramInfoLog(p)||"",P=s.getShaderInfoLog(v)||"",D=s.getShaderInfoLog(M)||"",U=I.trim(),N=P.trim(),B=D.trim(),z=!0,Z=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,v,M);else{let W=my(s,v,"vertex"),q=my(s,M,"fragment");Xt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+U+`
`+W+`
`+q)}else U!==""?qt("WebGLProgram: Program Info Log:",U):(N===""||B==="")&&(Z=!1);Z&&(E.diagnostics={runnable:z,programLog:U,vertexShader:{log:N,prefix:x},fragmentShader:{log:B,prefix:m}})}s.deleteShader(v),s.deleteShader(M),_=new To(s,p),b=pT(s,p)}let _;this.getUniforms=function(){return _===void 0&&T(this),_};let b;this.getAttributes=function(){return b===void 0&&T(this),b};let w=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(p,sT)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=rT++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=M,this}var wT=0,op=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new ap(t),e.set(t,n)),n}},ap=class{constructor(t){this.id=wT++,this.code=t,this.usedTimes=0}};function AT(i){return i===Ys||i===nc||i===ic}function CT(i,t,e,n,s,r){let o=new xa,a=new op,c=new Set,l=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(_){return c.add(_),_===0?"uv":`uv${_}`}function p(_,b,w,E,I,P){let D=E.fog,U=I.geometry,N=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?E.environment:null,B=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,z=t.get(_.envMap||N,B),Z=f[_.type],W=n.precision;_.precision!==null&&(W=n.getMaxPrecision(_.precision),W!==_.precision&&qt("WebGLProgram.getParameters:",_.precision,"not supported, using",W,"instead."));let q=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ot=q!==void 0?q.length:0,Mt=0;U.morphAttributes.position!==void 0&&(Mt=1),U.morphAttributes.normal!==void 0&&(Mt=2),U.morphAttributes.color!==void 0&&(Mt=3);let Vt,Y,ct,At;if(Z){let Tt=rs[Z];Vt=Tt.vertexShader,Y=Tt.fragmentShader}else{Vt=_.vertexShader,Y=_.fragmentShader;let Tt=a.getVertexShaderStage(_),re=a.getFragmentShaderStage(_);a.update(_,Tt,re),ct=Tt.id,At=re.id}let Ft=i.getRenderTarget(),vt=i.state.buffers.depth.getReversed(),Ot=I.isInstancedMesh===!0,Be=I.isBatchedMesh===!0,Bt=!!_.map,ne=!!_.matcap,ge=!!z,Q=ge&&z.isPMREMTexture===!0,pt=!!_.aoMap,lt=!!_.lightMap,Ct=!!_.bumpMap&&_.wireframe===!1,xt=!!_.normalMap,te=!!_.displacementMap,Ut=!!_.emissiveMap,ce=!!_.metalnessMap,de=!!_.roughnessMap,ve=_.anisotropy>0,k=_.clearcoat>0,pn=_.diffuseRoughness>0,le=_.dispersion>0,ze=_.retroreflectivity>0,ft=_.iridescence>0,ln=_.sheen>0,Gt=_.transmission>0,Kt=ve&&!!_.anisotropyMap,L=k&&!!_.clearcoatMap,A=k&&!!_.clearcoatNormalMap,V=k&&!!_.clearcoatRoughnessMap,et=pn&&!!_.diffuseRoughnessMap,j=ft&&!!_.iridescenceMap,dt=ft&&!!_.iridescenceThicknessMap,gt=ln&&!!_.sheenColorMap,J=ln&&!!_.sheenRoughnessMap,K=!!_.specularMap,mt=!!_.specularColorMap,Rt=!!_.specularIntensityMap,F=Gt&&!!_.transmissionMap,$=Gt&&!!_.thicknessMap,nt=!!_.gradientMap,at=!!_.alphaMap,St=_.alphaTest>0,bt=!!_.alphaHash,Zt=!!_.extensions,it=Ei;_.toneMapped&&(Ft===null||Ft.isXRRenderTarget===!0)&&(it=i.toneMapping);let ie=Q?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Nt={shaderID:Z,shaderType:_.type,shaderName:_.name,vertexShader:Vt,fragmentShader:Y,defines:_.defines,customVertexShaderID:ct,customFragmentShaderID:At,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:W,batching:Be,batchingColor:Be&&I._colorsTexture!==null,instancing:Ot,instancingColor:Ot&&I.instanceColor!==null,instancingMorph:Ot&&I.morphTexture!==null,outputColorSpace:Ft===null?i.outputColorSpace:Ft.isXRRenderTarget===!0?Ft.texture.colorSpace:me.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Bt,matcap:ne,envMap:ge,envMapMode:ge&&z.mapping,envMapPMREM:Q,envMapMaxLod:Q?ie.length-1:null,envMapSize:Q?ie[0].width:null,aoMap:pt,lightMap:lt,bumpMap:Ct,normalMap:xt,displacementMap:te,emissiveMap:Ut,normalMapObjectSpace:xt&&_.normalMapType===Og,normalMapTangentSpace:xt&&_.normalMapType===sc,packedNormalMap:xt&&_.normalMapType===sc&&AT(_.normalMap.format),metalnessMap:ce,roughnessMap:de,anisotropy:ve,anisotropyMap:Kt,clearcoat:k,clearcoatMap:L,clearcoatNormalMap:A,clearcoatRoughnessMap:V,diffuseRoughness:pn,diffuseRoughnessMap:et,dispersion:le,retroreflection:ze,iridescence:ft,iridescenceMap:j,iridescenceThicknessMap:dt,sheen:ln,sheenColorMap:gt,sheenRoughnessMap:J,specularMap:K,specularColorMap:mt,specularIntensityMap:Rt,transmission:Gt,transmissionMap:F,thicknessMap:$,gradientMap:nt,opaque:_.transparent===!1&&_.blending===So&&_.alphaToCoverage===!1,alphaMap:at,alphaTest:St,alphaHash:bt,combine:_.combine,mapUv:Bt&&d(_.map.channel),aoMapUv:pt&&d(_.aoMap.channel),lightMapUv:lt&&d(_.lightMap.channel),bumpMapUv:Ct&&d(_.bumpMap.channel),normalMapUv:xt&&d(_.normalMap.channel),displacementMapUv:te&&d(_.displacementMap.channel),emissiveMapUv:Ut&&d(_.emissiveMap.channel),metalnessMapUv:ce&&d(_.metalnessMap.channel),roughnessMapUv:de&&d(_.roughnessMap.channel),anisotropyMapUv:Kt&&d(_.anisotropyMap.channel),clearcoatMapUv:L&&d(_.clearcoatMap.channel),clearcoatNormalMapUv:A&&d(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&d(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&d(_.diffuseRoughnessMap.channel),iridescenceMapUv:j&&d(_.iridescenceMap.channel),iridescenceThicknessMapUv:dt&&d(_.iridescenceThicknessMap.channel),sheenColorMapUv:gt&&d(_.sheenColorMap.channel),sheenRoughnessMapUv:J&&d(_.sheenRoughnessMap.channel),specularMapUv:K&&d(_.specularMap.channel),specularColorMapUv:mt&&d(_.specularColorMap.channel),specularIntensityMapUv:Rt&&d(_.specularIntensityMap.channel),transmissionMapUv:F&&d(_.transmissionMap.channel),thicknessMapUv:$&&d(_.thicknessMap.channel),alphaMapUv:at&&d(_.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(xt||ve),vertexNormals:!!U.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!U.attributes.uv&&(Bt||at),fog:!!D,useFog:_.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||U.attributes.normal===void 0&&xt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:vt,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ot,morphTextureStride:Mt,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbeGrids:P.filter(Tt=>Tt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&w.length>0,shadowMapType:i.shadowMap.type,toneMapping:it,decodeVideoTexture:Bt&&_.map.isVideoTexture===!0&&me.getTransfer(_.map.colorSpace)===Ae,decodeVideoTextureEmissive:Ut&&_.emissiveMap.isVideoTexture===!0&&me.getTransfer(_.emissiveMap.colorSpace)===Ae,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===kn,flipSided:_.side===Mn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Zt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Zt&&_.extensions.multiDraw===!0||Be)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Nt.vertexUv1s=c.has(1),Nt.vertexUv2s=c.has(2),Nt.vertexUv3s=c.has(3),c.clear(),Nt}function x(_){let b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(let w in _.defines)b.push(w),b.push(_.defines[w]);return _.isRawShaderMaterial===!1&&(m(b,_),g(b,_)),b.push(_.customProgramCacheKey),b.join()}function m(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapPMREM),_.push(b.envMapMaxLod),_.push(b.envMapSize),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.diffuseRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.numSunLights),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numSunLightShadows),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbeGrids),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function g(_,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function y(_){let b=f[_.type],w;if(b){let E=rs[b];w=ty.clone(E.uniforms)}else w=_.uniforms;return w}function S(_,b){let w=h.get(b);return w!==void 0?++w.usedTimes:(w=new ET(i,b,_,s),l.push(w),h.set(b,w)),w}function v(_){if(--_.usedTimes===0){let b=l.indexOf(_);l[b]=l[l.length-1],l.pop(),h.delete(_.cacheKey),_.destroy()}}function M(_){a.remove(_)}function T(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:S,releaseProgram:v,releaseShaderCache:M,programs:l,dispose:T}}function RT(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function PT(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function vy(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Sy(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,p,x,m,g){let y=i[t];return y===void 0?(y={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:x,renderOrder:f.renderOrder,z:m,group:g},i[t]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=p,y.materialVariant=o(f),y.groupOrder=x,y.renderOrder=f.renderOrder,y.z=m,y.group=g),t++,y}function c(f,d,p,x,m,g,y){y.reversedDepth===!0&&(m=-m);let S=a(f,d,p,x,m,g);p.transmission>0?n.push(S):p.transparent===!0?s.push(S):e.push(S)}function l(f,d,p,x,m,g){let y=a(f,d,p,x,m,g);p.transmission>0?n.unshift(y):p.transparent===!0?s.unshift(y):e.unshift(y)}function h(f,d){e.length>1&&e.sort(f||PT),n.length>1&&n.sort(d||vy),s.length>1&&s.sort(d||vy)}function u(){for(let f=t,d=i.length;f<d;f++){let p=i[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:u,sort:h}}function IT(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Sy,i.set(n,[o])):s>=r.length?(o=new Sy,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function LT(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new R,color:new Wt};break;case"SpotLight":e={position:new R,direction:new R,color:new Wt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new R,color:new Wt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new R,skyColor:new Wt,groundColor:new Wt};break;case"RectAreaLight":e={color:new Wt,position:new R,halfWidth:new R,halfHeight:new R};break}return i[t.id]=e,e}}}function DT(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var NT=0;function UT(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function FT(i){let t=new LT,e=DT(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new R,r=new Ht,o=new Ht;function a(l){let h=0,u=0,f=0,d=0,p=0,x=0,m=0,g=0,y=0,S=0,v=0,M=0,T=0,_=0,b=0,w=0;l.sort(UT);for(let I=0,P=l.length;I<P;I++){let D=l[I],U=D.color,N=D.intensity,B=D.distance,z=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===Ys?z=D.shadow.map.texture:z=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)h+=U.r*N,u+=U.g*N,f+=U.b*N;else if(D.isSunLight){let Z=t.get(D);if(Z.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let W=D.shadow,q=e.get(D);q.shadowIntensity=W.intensity,q.shadowBias=W.bias,q.shadowNormalBias=W.normalBias,q.shadowRadius=W.radius,q.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[p]=q,n.sunShadowMap[p]=z;let ot=W.getViewportCount();for(let Mt=0;Mt<ot;Mt++)n.sunShadowMatrix[x+Mt]=W.getMatrix(Mt),n.sunShadowCascade[x+Mt]=W._cascadeData[Mt];x+=ot,p++}n.sun[d]=Z,d++}else if(D.isDirectionalLight){let Z=t.get(D);if(Z.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let W=D.shadow,q=e.get(D);q.shadowIntensity=W.intensity,q.shadowBias=W.bias,q.shadowNormalBias=W.normalBias,q.shadowRadius=W.radius,q.shadowMapSize=W.mapSize,n.directionalShadow[m]=q,n.directionalShadowMap[m]=z,n.directionalShadowMatrix[m]=D.shadow.matrix,M++}n.directional[m]=Z,m++}else if(D.isSpotLight){let Z=t.get(D);Z.position.setFromMatrixPosition(D.matrixWorld),Z.color.copy(U).multiplyScalar(N),Z.distance=B,Z.coneCos=Math.cos(D.angle),Z.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),Z.decay=D.decay,n.spot[y]=Z;let W=D.shadow;if(D.map&&(n.spotLightMap[b]=D.map,b++,W.updateMatrices(D),D.castShadow&&w++),n.spotLightMatrix[y]=W.matrix,D.castShadow){let q=e.get(D);q.shadowIntensity=W.intensity,q.shadowBias=W.bias,q.shadowNormalBias=W.normalBias,q.shadowRadius=W.radius,q.shadowMapSize=W.mapSize,n.spotShadow[y]=q,n.spotShadowMap[y]=z,_++}y++}else if(D.isRectAreaLight){let Z=t.get(D);Z.color.copy(U).multiplyScalar(N),Z.halfWidth.set(D.width*.5,0,0),Z.halfHeight.set(0,D.height*.5,0),n.rectArea[S]=Z,S++}else if(D.isPointLight){let Z=t.get(D);if(Z.color.copy(D.color).multiplyScalar(D.intensity),Z.distance=D.distance,Z.decay=D.decay,D.castShadow){let W=D.shadow,q=e.get(D);q.shadowIntensity=W.intensity,q.shadowBias=W.bias,q.shadowNormalBias=W.normalBias,q.shadowRadius=W.radius,q.shadowMapSize=W.mapSize,q.shadowCameraNear=W.camera.near,q.shadowCameraFar=W.camera.far,n.pointShadow[g]=q,n.pointShadowMap[g]=z,n.pointShadowMatrix[g]=D.shadow.matrix,T++}n.point[g]=Z,g++}else if(D.isHemisphereLight){let Z=t.get(D);Z.skyColor.copy(D.color).multiplyScalar(N),Z.groundColor.copy(D.groundColor).multiplyScalar(N),n.hemi[v]=Z,v++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Et.LTC_FLOAT_1,n.rectAreaLTC2=Et.LTC_FLOAT_2):(n.rectAreaLTC1=Et.LTC_HALF_1,n.rectAreaLTC2=Et.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let E=n.hash;(E.sunLength!==d||E.directionalLength!==m||E.pointLength!==g||E.spotLength!==y||E.rectAreaLength!==S||E.hemiLength!==v||E.numSunShadows!==p||E.numDirectionalShadows!==M||E.numPointShadows!==T||E.numSpotShadows!==_||E.numSpotMaps!==b)&&(n.sun.length=d,n.directional.length=m,n.spot.length=y,n.rectArea.length=S,n.point.length=g,n.hemi.length=v,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.directionalShadowMatrix.length=M,n.pointShadow.length=T,n.pointShadowMap.length=T,n.pointShadowMatrix.length=T,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+b-w,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=w,E.sunLength=d,E.directionalLength=m,E.pointLength=g,E.spotLength=y,E.rectAreaLength=S,E.hemiLength=v,E.numSunShadows=p,E.numDirectionalShadows=M,E.numPointShadows=T,E.numSpotShadows=_,E.numSpotMaps=b,n.version=NT++)}function c(l,h){let u=0,f=0,d=0,p=0,x=0,m=0,g=h.matrixWorldInverse;for(let y=0,S=l.length;y<S;y++){let v=l[y];if(v.isSunLight){let M=n.sun[u];M.direction.setFromMatrixPosition(v.matrixWorld),M.direction.transformDirection(g),u++}else if(v.isDirectionalLight){let M=n.directional[f];M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),f++}else if(v.isSpotLight){let M=n.spot[p];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(g),M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),p++}else if(v.isRectAreaLight){let M=n.rectArea[x];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),M.halfWidth.set(v.width*.5,0,0),M.halfHeight.set(0,v.height*.5,0),M.halfWidth.applyMatrix4(o),M.halfHeight.applyMatrix4(o),x++}else if(v.isPointLight){let M=n.point[d];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(g),d++}else if(v.isHemisphereLight){let M=n.hemi[m];M.direction.setFromMatrixPosition(v.matrixWorld),M.direction.transformDirection(g),m++}}}return{setup:a,setupView:c,state:n}}function My(i){let t=new FT(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):e.push(u)}function a(u){n.push(u)}function c(){t.setup(e),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function l(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function OT(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new My(i),t.set(s,[a])):r>=o.length?(a=new My(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var kT=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,BT=`uniform sampler2D shadow_pass;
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
}`,zT=[new R(1,0,0),new R(-1,0,0),new R(0,1,0),new R(0,-1,0),new R(0,0,1),new R(0,0,-1)],VT=[new R(0,-1,0),new R(0,-1,0),new R(0,0,1),new R(0,0,-1),new R(0,-1,0),new R(0,-1,0)],by=new Ht,rc=new R,tp=new R;function HT(i,t,e){let n=new zs,s=new tt,r=new tt,o=new qe,a=new nh,c=new ih,l={},h=e.maxTextureSize,u={[Oi]:Mn,[Mn]:Oi,[kn]:kn},f=new Ti({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new tt},radius:{value:4}},vertexShader:kT,fragmentShader:BT}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new sn;p.setAttribute("position",new je(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Ye(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vr;let g=this.type;this.render=function(T,_,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;this.type===pg&&(qt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=vr);let w=i.getRenderTarget(),E=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),P=i.state;P.setBlending(Sr),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let D=g!==this.type;D&&_.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(N=>N.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,N=T.length;U<N;U++){let B=T[U],z=B.shadow;if(z===void 0){qt("WebGLShadowMap:",B,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);let Z=z.getFrameExtents();s.multiply(Z),r.copy(z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Z.x),s.x=r.x*Z.x,z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Z.y),s.y=r.y*Z.y,z.mapSize.y=r.y));let W=i.state.buffers.depth.getReversed();if(z.camera._reversedDepth=W,z.map===null||D===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===vo){if(B.isPointLight){qt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new ui(s.x,s.y,{format:Ys,type:Bi,minFilter:qn,magFilter:qn,generateMipmaps:!1}),z.map.texture.name=B.name+".shadowMap",z.map.depthTexture=new bs(s.x,s.y,pi),z.map.depthTexture.name=B.name+".shadowMapDepth",z.map.depthTexture.format=Qi,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Qe,z.map.depthTexture.magFilter=Qe}else B.isPointLight?(z.map=new ac(s.x),z.map.depthTexture=new Ra(s.x,ki)):(z.map=new ui(s.x,s.y),z.map.depthTexture=new bs(s.x,s.y,ki)),z.map.depthTexture.name=B.name+".shadowMap",z.map.depthTexture.format=Qi,this.type===vr?(z.map.depthTexture.compareFunction=W?Gd:Hd,z.map.depthTexture.minFilter=qn,z.map.depthTexture.magFilter=qn):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Qe,z.map.depthTexture.magFilter=Qe);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==s.x||z.map.height!==s.y)&&z.map.setSize(s.x,s.y);let q=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();B.isPointLight!==!0&&z.updateMatrices(B,b);let ot=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:b.layers;for(let Mt=0;Mt<q;Mt++){let Vt=z.getCamera(Mt);if(B.isPointLight){let Y=z.camera,ct=z.matrix,At=B.distance||Y.far;At!==Y.far&&(Y.far=At,Y.updateProjectionMatrix()),rc.setFromMatrixPosition(B.matrixWorld),Y.position.copy(rc),tp.copy(Y.position),tp.add(zT[Mt]),Y.up.copy(VT[Mt]),Y.lookAt(tp),Y.updateMatrixWorld(),ct.makeTranslation(-rc.x,-rc.y,-rc.z),by.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),z._frustum.setFromProjectionMatrix(by,Y.coordinateSystem,Y.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)i.setRenderTarget(z.map,Mt),i.clear();else{Mt===0&&(i.setRenderTarget(z.map),i.clear());let Y=z.getViewport(Mt);o.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),P.viewport(o)}n=z.getFrustum(Mt),v(_,b,Vt,B,ot,this.type)}z.isPointLightShadow!==!0&&this.type===vo&&y(z,b),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(w,E,I)};function y(T,_){let b=t.update(x);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,d.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),T.mapPass===null?T.mapPass=new ui(s.x,s.y,{format:Ys,type:Bi}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),f.uniforms.shadow_pass.value=T.map.depthTexture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(_,null,b,f,x,null),d.uniforms.shadow_pass.value=T.mapPass.texture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(_,null,b,d,x,null)}function S(T,_,b,w){let E=null,I=b.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(I!==void 0)E=I;else if(E=b.isPointLight===!0?c:a,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let P=E.uuid,D=_.uuid,U=l[P];U===void 0&&(U={},l[P]=U);let N=U[D];N===void 0&&(N=E.clone(),U[D]=N,_.addEventListener("dispose",M)),E=N}if(E.visible=_.visible,E.wireframe=_.wireframe,w===vo?E.side=_.shadowSide!==null?_.shadowSide:_.side:E.side=_.shadowSide!==null?_.shadowSide:u[_.side],E.alphaMap=_.alphaMap,E.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,E.map=_.map,E.clipShadows=_.clipShadows,E.clippingPlanes=_.clippingPlanes,E.clipIntersection=_.clipIntersection,E.displacementMap=_.displacementMap,E.displacementScale=_.displacementScale,E.displacementBias=_.displacementBias,E.wireframeLinewidth=_.wireframeLinewidth,E.linewidth=_.linewidth,b.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let P=i.properties.get(E);P.light=b}return E}function v(T,_,b,w,E,I){if(T.visible===!1)return;if(T.layers.test(E)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&I===vo)&&(!T.frustumCulled||T.intersectsFrustum(n))){T.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,T.matrixWorld);let U=t.update(T),N=T.material;if(Array.isArray(N)){let B=U.groups;for(let z=0,Z=B.length;z<Z;z++){let W=B[z],q=N[W.materialIndex];if(q&&q.visible){let ot=S(T,q,w,I);T.onBeforeShadow(i,T,_,b,U,ot,W),i.renderBufferDirect(b,null,U,ot,T,W),T.onAfterShadow(i,T,_,b,U,ot,W)}}}else if(N.visible){let B=S(T,N,w,I);T.onBeforeShadow(i,T,_,b,U,B,null),i.renderBufferDirect(b,null,U,B,T,null),T.onAfterShadow(i,T,_,b,U,B,null)}}let D=T.children;for(let U=0,N=D.length;U<N;U++)v(D[U],_,b,w,E,I)}function M(T){T.target.removeEventListener("dispose",M);for(let b in l){let w=l[b],E=T.target.uuid;E in w&&(w[E].dispose(),delete w[E])}}}function GT(i,t){function e(){let F=!1,$=new qe,nt=null,at=new qe(0,0,0,0);return{setMask:function(St){nt!==St&&!F&&(i.colorMask(St,St,St,St),nt=St)},setLocked:function(St){F=St},setClear:function(St,bt,Zt,it,ie){ie===!0&&(St*=it,bt*=it,Zt*=it),$.set(St,bt,Zt,it),at.equals($)===!1&&(i.clearColor(St,bt,Zt,it),at.copy($))},reset:function(){F=!1,nt=null,at.set(-1,0,0,0)}}}function n(){let F=!1,$=!1,nt=null,at=null,St=null;return{setReversed:function(bt){if($!==bt){let Zt=t.get("EXT_clip_control");bt?Zt.clipControlEXT(Zt.LOWER_LEFT_EXT,Zt.ZERO_TO_ONE_EXT):Zt.clipControlEXT(Zt.LOWER_LEFT_EXT,Zt.NEGATIVE_ONE_TO_ONE_EXT),$=bt;let it=St;St=null,this.setClear(it)}},getReversed:function(){return $},setTest:function(bt){bt?vt(i.DEPTH_TEST):Ot(i.DEPTH_TEST)},setMask:function(bt){nt!==bt&&!F&&(i.depthMask(bt),nt=bt)},setFunc:function(bt){if($&&(bt=$g[bt]),at!==bt){switch(bt){case Il:i.depthFunc(i.NEVER);break;case Ll:i.depthFunc(i.ALWAYS);break;case Dl:i.depthFunc(i.LESS);break;case ao:i.depthFunc(i.LEQUAL);break;case Nl:i.depthFunc(i.EQUAL);break;case Ul:i.depthFunc(i.GEQUAL);break;case Fl:i.depthFunc(i.GREATER);break;case Ol:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}at=bt}},setLocked:function(bt){F=bt},setClear:function(bt){St!==bt&&(St=bt,$&&(bt=1-bt),i.clearDepth(bt))},reset:function(){F=!1,nt=null,at=null,St=null,$=!1}}}function s(){let F=!1,$=null,nt=null,at=null,St=null,bt=null,Zt=null,it=null,ie=null;return{setTest:function(Nt){F||(Nt?vt(i.STENCIL_TEST):Ot(i.STENCIL_TEST))},setMask:function(Nt){$!==Nt&&!F&&(i.stencilMask(Nt),$=Nt)},setFunc:function(Nt,Tt,re){(nt!==Nt||at!==Tt||St!==re)&&(i.stencilFunc(Nt,Tt,re),nt=Nt,at=Tt,St=re)},setOp:function(Nt,Tt,re){(bt!==Nt||Zt!==Tt||it!==re)&&(i.stencilOp(Nt,Tt,re),bt=Nt,Zt=Tt,it=re)},setLocked:function(Nt){F=Nt},setClear:function(Nt){ie!==Nt&&(i.clearStencil(Nt),ie=Nt)},reset:function(){F=!1,$=null,nt=null,at=null,St=null,bt=null,Zt=null,it=null,ie=null}}}let r=new e,o=new n,a=new s,c={},l=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],x=null,m=!1,g=null,y=null,S=null,v=null,M=null,T=null,_=null,b=new Wt(0,0,0),w=0,E=!1,I=null,P=null,D=null,U=null,N=null,B=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,Z=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(W)[1]),z=Z>=1):W.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),z=Z>=2);let q=null,ot={},Mt=i.getParameter(i.SCISSOR_BOX),Vt=i.getParameter(i.VIEWPORT),Y=new qe().fromArray(Mt),ct=new qe().fromArray(Vt);function At(F,$,nt,at){let St=new Uint8Array(4),bt=i.createTexture();i.bindTexture(F,bt),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Zt=0;Zt<nt;Zt++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D($,0,i.RGBA,1,1,at,0,i.RGBA,i.UNSIGNED_BYTE,St):i.texImage2D($+Zt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,St);return bt}let Ft={};Ft[i.TEXTURE_2D]=At(i.TEXTURE_2D,i.TEXTURE_2D,1),Ft[i.TEXTURE_CUBE_MAP]=At(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ft[i.TEXTURE_2D_ARRAY]=At(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ft[i.TEXTURE_3D]=At(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),vt(i.DEPTH_TEST),o.setFunc(ao),xt(!1),te(Sd),vt(i.CULL_FACE),lt(Sr);function vt(F){h[F]!==!0&&(i.enable(F),h[F]=!0)}function Ot(F){h[F]!==!1&&(i.disable(F),h[F]=!1)}function Be(F,$){return F===i.FRAMEBUFFER?f[i.DRAW_FRAMEBUFFER]===$&&f[i.READ_FRAMEBUFFER]===$?!1:(i.bindFramebuffer(i.FRAMEBUFFER,$),f[i.DRAW_FRAMEBUFFER]=$,f[i.READ_FRAMEBUFFER]=$,!0):f[F]===$?!1:(i.bindFramebuffer(F,$),f[F]=$,!0)}function Bt(F){return F===i.FRAMEBUFFER&&(F=i.DRAW_FRAMEBUFFER),f[F]||null}function ne(F,$){let nt=p,at=!1;if(F){nt=d.get($),nt===void 0&&(nt=[],d.set($,nt));let St=F.textures;if(nt.length!==St.length||nt[0]!==i.COLOR_ATTACHMENT0){for(let bt=0,Zt=St.length;bt<Zt;bt++)nt[bt]=i.COLOR_ATTACHMENT0+bt;nt.length=St.length,at=!0}}else nt[0]!==i.BACK&&(nt[0]=i.BACK,at=!0);at&&i.drawBuffers(nt)}function ge(F){return x!==F?(i.useProgram(F),x=F,!0):!1}let Q={[Mr]:i.FUNC_ADD,[gg]:i.FUNC_SUBTRACT,[yg]:i.FUNC_REVERSE_SUBTRACT};Q[_g]=i.MIN,Q[xg]=i.MAX;let pt={[vg]:i.ZERO,[Sg]:i.ONE,[Mg]:i.SRC_COLOR,[Ed]:i.SRC_ALPHA,[Cg]:i.SRC_ALPHA_SATURATE,[wg]:i.DST_COLOR,[Tg]:i.DST_ALPHA,[bg]:i.ONE_MINUS_SRC_COLOR,[wd]:i.ONE_MINUS_SRC_ALPHA,[Ag]:i.ONE_MINUS_DST_COLOR,[Eg]:i.ONE_MINUS_DST_ALPHA,[Rg]:i.CONSTANT_COLOR,[Pg]:i.ONE_MINUS_CONSTANT_COLOR,[Ig]:i.CONSTANT_ALPHA,[Lg]:i.ONE_MINUS_CONSTANT_ALPHA};function lt(F,$,nt,at,St,bt,Zt,it,ie,Nt){if(F===Sr){m===!0&&(Ot(i.BLEND),m=!1);return}if(m===!1&&(vt(i.BLEND),m=!0),F!==mg){if(F!==g||Nt!==E){if((y!==Mr||M!==Mr)&&(i.blendEquation(i.FUNC_ADD),y=Mr,M=Mr),Nt)switch(F){case So:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Md:i.blendFunc(i.ONE,i.ONE);break;case bd:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Td:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Xt("WebGLState: Invalid blending: ",F);break}else switch(F){case So:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Md:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case bd:Xt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Td:Xt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Xt("WebGLState: Invalid blending: ",F);break}S=null,v=null,T=null,_=null,b.set(0,0,0),w=0,g=F,E=Nt}return}St=St||$,bt=bt||nt,Zt=Zt||at,($!==y||St!==M)&&(i.blendEquationSeparate(Q[$],Q[St]),y=$,M=St),(nt!==S||at!==v||bt!==T||Zt!==_)&&(i.blendFuncSeparate(pt[nt],pt[at],pt[bt],pt[Zt]),S=nt,v=at,T=bt,_=Zt),(it.equals(b)===!1||ie!==w)&&(i.blendColor(it.r,it.g,it.b,ie),b.copy(it),w=ie),g=F,E=!1}function Ct(F,$){F.side===kn?Ot(i.CULL_FACE):vt(i.CULL_FACE);let nt=F.side===Mn;$&&(nt=!nt),xt(nt),F.blending===So&&F.transparent===!1?lt(Sr):lt(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),o.setFunc(F.depthFunc),o.setTest(F.depthTest),o.setMask(F.depthWrite),r.setMask(F.colorWrite);let at=F.stencilWrite;a.setTest(at),at&&(a.setMask(F.stencilWriteMask),a.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),a.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),ce(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?vt(i.SAMPLE_ALPHA_TO_COVERAGE):Ot(i.SAMPLE_ALPHA_TO_COVERAGE)}function xt(F){I!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),I=F)}function te(F){F!==fg?(vt(i.CULL_FACE),F!==P&&(F===Sd?i.cullFace(i.BACK):F===dg?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ot(i.CULL_FACE),P=F}function Ut(F){F!==D&&(z&&i.lineWidth(F),D=F)}function ce(F,$,nt){F?(vt(i.POLYGON_OFFSET_FILL),(U!==$||N!==nt)&&(U=$,N=nt,o.getReversed()&&($=-$,nt=-nt),i.polygonOffset($,nt))):Ot(i.POLYGON_OFFSET_FILL)}function de(F){F?vt(i.SCISSOR_TEST):Ot(i.SCISSOR_TEST)}function ve(F){F===void 0&&(F=i.TEXTURE0+B-1),q!==F&&(i.activeTexture(F),q=F)}function k(F,$,nt){nt===void 0&&(q===null?nt=i.TEXTURE0+B-1:nt=q);let at=ot[nt];at===void 0&&(at={type:void 0,texture:void 0},ot[nt]=at),(at.type!==F||at.texture!==$)&&(q!==nt&&(i.activeTexture(nt),q=nt),i.bindTexture(F,$||Ft[F]),at.type=F,at.texture=$)}function pn(){let F=ot[q];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function le(){try{i.compressedTexImage2D(...arguments)}catch(F){Xt("WebGLState:",F)}}function ze(){try{i.compressedTexImage3D(...arguments)}catch(F){Xt("WebGLState:",F)}}function ft(){try{i.texSubImage2D(...arguments)}catch(F){Xt("WebGLState:",F)}}function ln(){try{i.texSubImage3D(...arguments)}catch(F){Xt("WebGLState:",F)}}function Gt(){try{i.compressedTexSubImage2D(...arguments)}catch(F){Xt("WebGLState:",F)}}function Kt(){try{i.compressedTexSubImage3D(...arguments)}catch(F){Xt("WebGLState:",F)}}function L(){try{i.texStorage2D(...arguments)}catch(F){Xt("WebGLState:",F)}}function A(){try{i.texStorage3D(...arguments)}catch(F){Xt("WebGLState:",F)}}function V(){try{i.texImage2D(...arguments)}catch(F){Xt("WebGLState:",F)}}function et(){try{i.texImage3D(...arguments)}catch(F){Xt("WebGLState:",F)}}function j(F){return u[F]!==void 0?u[F]:i.getParameter(F)}function dt(F,$){u[F]!==$&&(i.pixelStorei(F,$),u[F]=$)}function gt(F){Y.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),Y.copy(F))}function J(F){ct.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),ct.copy(F))}function K(F,$){let nt=l.get($);nt===void 0&&(nt=new WeakMap,l.set($,nt));let at=nt.get(F);at===void 0&&(at=i.getUniformBlockIndex($,F.name),i.uniformBlockBinding($,at,at),nt.set(F,at))}function mt(F,$,nt){let St=l.get($).get(F);c[St]!==nt&&(i.bindBufferBase(i.UNIFORM_BUFFER,St,nt),c[St]=nt)}function Rt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},q=null,ot={},f={},c={},d=new WeakMap,p=[],x=null,m=!1,g=null,y=null,S=null,v=null,M=null,T=null,_=null,b=new Wt(0,0,0),w=0,E=!1,I=null,P=null,D=null,U=null,N=null,Y.set(0,0,i.canvas.width,i.canvas.height),ct.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:vt,disable:Ot,bindFramebuffer:Be,getBoundFramebuffer:Bt,drawBuffers:ne,useProgram:ge,setBlending:lt,setMaterial:Ct,setFlipSided:xt,setCullFace:te,setLineWidth:Ut,setPolygonOffset:ce,setScissorTest:de,activeTexture:ve,bindTexture:k,unbindTexture:pn,compressedTexImage2D:le,compressedTexImage3D:ze,texImage2D:V,texImage3D:et,pixelStorei:dt,getParameter:j,updateUBOMapping:K,uniformBlockBinding:mt,texStorage2D:L,texStorage3D:A,texSubImage2D:ft,texSubImage3D:ln,compressedTexSubImage2D:Gt,compressedTexSubImage3D:Kt,scissor:gt,viewport:J,reset:Rt}}function WT(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new tt,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,x=new FinalizationRegistry(L=>p.delete(L)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,A){return m?new OffscreenCanvas(L,A):ya("canvas")}function y(L,A,V){let et=1,j=Kt(L);if((j.width>V||j.height>V)&&(et=V/Math.max(j.width,j.height)),et<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let dt=Math.floor(et*j.width),gt=Math.floor(et*j.height);f===void 0&&(f=g(dt,gt));let J=A?g(dt,gt):f;return J.width=dt,J.height=gt,J.getContext("2d").drawImage(L,0,0,dt,gt),qt("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+dt+"x"+gt+")."),J}else return"data"in L&&qt("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),L;return L}function S(L){return L.type===pi&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:L.generateMipmaps}function v(L){i.generateMipmap(L)}function M(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(L,A,V,et,j,dt=!1){if(L!==null){if(i[L]!==void 0)return i[L];qt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let gt;et&&(gt=t.get("EXT_texture_norm16"),gt||qt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=A;if(A===i.RED&&(V===i.FLOAT&&(J=i.R32F),V===i.HALF_FLOAT&&(J=i.R16F),V===i.UNSIGNED_BYTE&&(J=i.R8),V===i.UNSIGNED_SHORT&&gt&&(J=gt.R16_EXT),V===i.SHORT&&gt&&(J=gt.R16_SNORM_EXT)),A===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(J=i.R8UI),V===i.UNSIGNED_SHORT&&(J=i.R16UI),V===i.UNSIGNED_INT&&(J=i.R32UI),V===i.BYTE&&(J=i.R8I),V===i.SHORT&&(J=i.R16I),V===i.INT&&(J=i.R32I)),A===i.RG&&(V===i.FLOAT&&(J=i.RG32F),V===i.HALF_FLOAT&&(J=i.RG16F),V===i.UNSIGNED_BYTE&&(J=i.RG8),V===i.UNSIGNED_SHORT&&gt&&(J=gt.RG16_EXT),V===i.SHORT&&gt&&(J=gt.RG16_SNORM_EXT)),A===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(J=i.RG8UI),V===i.UNSIGNED_SHORT&&(J=i.RG16UI),V===i.UNSIGNED_INT&&(J=i.RG32UI),V===i.BYTE&&(J=i.RG8I),V===i.SHORT&&(J=i.RG16I),V===i.INT&&(J=i.RG32I)),A===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(J=i.RGB8UI),V===i.UNSIGNED_SHORT&&(J=i.RGB16UI),V===i.UNSIGNED_INT&&(J=i.RGB32UI),V===i.BYTE&&(J=i.RGB8I),V===i.SHORT&&(J=i.RGB16I),V===i.INT&&(J=i.RGB32I)),A===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),V===i.UNSIGNED_INT&&(J=i.RGBA32UI),V===i.BYTE&&(J=i.RGBA8I),V===i.SHORT&&(J=i.RGBA16I),V===i.INT&&(J=i.RGBA32I)),A===i.RGB&&(V===i.UNSIGNED_SHORT&&gt&&(J=gt.RGB16_EXT),V===i.SHORT&&gt&&(J=gt.RGB16_SNORM_EXT),V===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&(J=i.R11F_G11F_B10F)),A===i.RGBA){let K=dt?ga:me.getTransfer(j);V===i.FLOAT&&(J=i.RGBA32F),V===i.HALF_FLOAT&&(J=i.RGBA16F),V===i.UNSIGNED_BYTE&&(J=K===Ae?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT&&gt&&(J=gt.RGBA16_EXT),V===i.SHORT&&gt&&(J=gt.RGBA16_SNORM_EXT),V===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function _(L,A){let V;return L?A===null||A===ki||A===Tr?V=i.DEPTH24_STENCIL8:A===pi?V=i.DEPTH32F_STENCIL8:A===Mo&&(V=i.DEPTH24_STENCIL8,qt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===ki||A===Tr?V=i.DEPTH_COMPONENT24:A===pi?V=i.DEPTH_COMPONENT32F:A===Mo&&(V=i.DEPTH_COMPONENT16),V}function b(L,A){return S(L)===!0||L.isFramebufferTexture&&L.minFilter!==Qe&&L.minFilter!==qn?Math.log2(Math.max(A.width,A.height))+1:L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?A.mipmaps.length:1}function w(L){let A=new WeakRef(L);n.get(L).__ref=A,p.add(A),x.register(L,A,A)}function E(L){let A=n.get(L).__ref;A!==void 0&&(p.delete(A),x.unregister(A))}function I(L){D(L.target)}function P(L){U(L.target)}function D(L){L.removeEventListener("dispose",I),E(L),B(L),L.isVideoTexture&&h.delete(L),L.isHTMLTexture&&u.delete(L)}function U(L){L.removeEventListener("dispose",P),E(L),Z(L)}function N(){for(let L of p){let A=L.deref();A!==void 0&&(A.isRenderTarget===!0?U(A):D(A))}p.clear(),u.clear()}function B(L){let A=n.get(L);if(A.__webglInit===void 0)return;let V=L.source,et=d.get(V);if(et){let j=et[A.__cacheKey];j.usedTimes--,j.usedTimes===0&&z(L),Object.keys(et).length===0&&d.delete(V)}n.remove(L)}function z(L){let A=n.get(L);i.deleteTexture(A.__webglTexture);let V=L.source,et=d.get(V);delete et[A.__cacheKey],o.memory.textures--}function Z(L){let A=n.get(L);A.__depthDisposeCallback&&A.__depthDisposeCallback();let V=L.depthTexture;if(V&&V.renderTarget===L&&D(V),L.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(A.__webglFramebuffer[j]))for(let dt=0;dt<A.__webglFramebuffer[j].length;dt++)i.deleteFramebuffer(A.__webglFramebuffer[j][dt]);else i.deleteFramebuffer(A.__webglFramebuffer[j]);A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer[j])}else{if(Array.isArray(A.__webglFramebuffer))for(let j=0;j<A.__webglFramebuffer.length;j++)i.deleteFramebuffer(A.__webglFramebuffer[j]);else i.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&i.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let j=0;j<A.__webglColorRenderbuffer.length;j++)A.__webglColorRenderbuffer[j]&&i.deleteRenderbuffer(A.__webglColorRenderbuffer[j]);A.__webglDepthRenderbuffer&&i.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let et=L.textures;for(let j=0,dt=et.length;j<dt;j++){let gt=n.get(et[j]);gt.__webglTexture&&(i.deleteTexture(gt.__webglTexture),o.memory.textures--),n.remove(et[j])}n.remove(L)}let W=0;function q(){W=0}function ot(){return W}function Mt(L){W=L}function Vt(){let L=W;return L>=s.maxTextures&&qt("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,L}function Y(L){let A=[];return A.push(L.wrapS),A.push(L.wrapT),A.push(L.wrapR||0),A.push(L.magFilter),A.push(L.minFilter),A.push(L.anisotropy),A.push(L.internalFormat),A.push(L.format),A.push(L.type),A.push(L.generateMipmaps),A.push(L.mipmapsAutoUpdate),A.push(L.premultiplyAlpha),A.push(L.flipY),A.push(L.unpackAlignment),A.push(L.colorSpace),A.join()}function ct(L,A){let V=n.get(L);if(L.isVideoTexture&&ln(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&V.__version!==L.version){let et=L.image;if(et===null)qt("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)qt("WebGLRenderer: Texture marked for update but image is incomplete");else{lt(V,L,A);return}}else L.isExternalTexture&&(V.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+A)}function At(L,A){let V=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&V.__version!==L.version){lt(V,L,A);return}else L.isExternalTexture&&(V.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+A)}function Ft(L,A){let V=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&V.__version!==L.version){lt(V,L,A);return}e.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+A)}function vt(L,A){let V=n.get(L);if(L.version>0&&V.__version!==L.version){Ct(V,L,A);return}e.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+A)}let Ot={[kl]:i.REPEAT,[Ki]:i.CLAMP_TO_EDGE,[Bl]:i.MIRRORED_REPEAT},Be={[Qe]:i.NEAREST,[mh]:i.NEAREST_MIPMAP_NEAREST,[Ud]:i.NEAREST_MIPMAP_LINEAR,[qn]:i.LINEAR,[Ug]:i.LINEAR_MIPMAP_NEAREST,[br]:i.LINEAR_MIPMAP_LINEAR},Bt={[Bg]:i.NEVER,[Wd]:i.ALWAYS,[zg]:i.LESS,[Hd]:i.LEQUAL,[Vg]:i.EQUAL,[Gd]:i.GEQUAL,[Hg]:i.GREATER,[Gg]:i.NOTEQUAL};function ne(L,A){let V=A.magFilter,et=A.minFilter;if(A.type===pi&&A.format!==Qi&&A.format!==is&&t.has("OES_texture_float_linear")===!1&&((V!==Qe||et!==Qe&&et!==mh)&&ji("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),V=Qe,et=et!==Qe&&et!==qn&&A.mipmaps.length>0?mh:Qe),i.texParameteri(L,i.TEXTURE_WRAP_S,Ot[A.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,Ot[A.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,Ot[A.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,Be[V]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,Be[et]),A.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,Bt[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Qe||A.minFilter!==Ud&&A.minFilter!==br||A.type===pi&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){let j=t.get("EXT_texture_filter_anisotropic");i.texParameterf(L,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function ge(L,A){let V=!1;L.__webglInit===void 0&&(L.__webglInit=!0,A.addEventListener("dispose",I),w(A));let et=A.source,j=d.get(et);j===void 0&&(j={},d.set(et,j));let dt=Y(A);if(dt!==L.__cacheKey){j[dt]===void 0&&(j[dt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,V=!0),j[dt].usedTimes++;let gt=j[L.__cacheKey];gt!==void 0&&(j[L.__cacheKey].usedTimes--,gt.usedTimes===0&&z(A)),L.__cacheKey=dt,L.__webglTexture=j[dt].texture}return V}function Q(L,A,V){return Math.floor(Math.floor(L/V)/A)}function pt(L,A,V,et){let dt=L.updateRanges;if(dt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,A.width,A.height,V,et,A.data);else{dt.sort((Rt,F)=>Rt.start-F.start);let gt=0;for(let Rt=1;Rt<dt.length;Rt++){let F=dt[gt],$=dt[Rt],nt=F.start+F.count,at=Q($.start,A.width,4),St=Q(F.start,A.width,4);$.start<=nt+1&&at===St&&Q($.start+$.count-1,A.width,4)===at?F.count=Math.max(F.count,$.start+$.count-F.start):(++gt,dt[gt]=$)}dt.length=gt+1;let J=e.getParameter(i.UNPACK_ROW_LENGTH),K=e.getParameter(i.UNPACK_SKIP_PIXELS),mt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,A.width);for(let Rt=0,F=dt.length;Rt<F;Rt++){let $=dt[Rt],nt=Math.floor($.start/4),at=Math.ceil($.count/4),St=nt%A.width,bt=Math.floor(nt/A.width),Zt=at,it=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,St),e.pixelStorei(i.UNPACK_SKIP_ROWS,bt),e.texSubImage2D(i.TEXTURE_2D,0,St,bt,Zt,it,V,et,A.data)}L.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,J),e.pixelStorei(i.UNPACK_SKIP_PIXELS,K),e.pixelStorei(i.UNPACK_SKIP_ROWS,mt)}}function lt(L,A,V){let et=i.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(et=i.TEXTURE_2D_ARRAY),A.isData3DTexture&&(et=i.TEXTURE_3D);let j=ge(L,A),dt=A.source;e.bindTexture(et,L.__webglTexture,i.TEXTURE0+V);let gt=n.get(dt);if(dt.version!==gt.__version||j===!0){if(e.activeTexture(i.TEXTURE0+V),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){let it=me.getPrimaries(me.workingColorSpace),ie=A.colorSpace===As?null:me.getPrimaries(A.colorSpace),Nt=A.colorSpace===As||it===ie?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Nt)}e.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment);let K=y(A.image,!1,s.maxTextureSize);K=Gt(A,K);let mt=r.convert(A.format,A.colorSpace),Rt=r.convert(A.type),F=T(A.internalFormat,mt,Rt,A.normalized,A.colorSpace,A.isVideoTexture);ne(et,A);let $,nt=A.mipmaps,at=A.isVideoTexture!==!0,St=gt.__version===void 0||j===!0,bt=dt.dataReady,Zt=b(A,K);if(A.isDepthTexture)F=_(A.format===is,A.type),St&&(at?e.texStorage2D(i.TEXTURE_2D,1,F,K.width,K.height):e.texImage2D(i.TEXTURE_2D,0,F,K.width,K.height,0,mt,Rt,null));else if(A.isDataTexture)if(nt.length>0){at&&St&&e.texStorage2D(i.TEXTURE_2D,Zt,F,nt[0].width,nt[0].height);for(let it=0,ie=nt.length;it<ie;it++)$=nt[it],at?bt&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,$.width,$.height,mt,Rt,$.data):e.texImage2D(i.TEXTURE_2D,it,F,$.width,$.height,0,mt,Rt,$.data);A.generateMipmaps=!1}else at?(St&&e.texStorage2D(i.TEXTURE_2D,Zt,F,K.width,K.height),bt&&pt(A,K,mt,Rt)):e.texImage2D(i.TEXTURE_2D,0,F,K.width,K.height,0,mt,Rt,K.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){at&&St&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Zt,F,nt[0].width,nt[0].height,K.depth);for(let it=0,ie=nt.length;it<ie;it++)if($=nt[it],A.format!==zi)if(mt!==null)if(at){if(bt)if(A.layerUpdates.size>0){let Nt=jd($.width,$.height,A.format,A.type);for(let Tt of A.layerUpdates){let re=$.data.subarray(Tt*Nt/$.data.BYTES_PER_ELEMENT,(Tt+1)*Nt/$.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,Tt,$.width,$.height,1,mt,re)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,0,$.width,$.height,K.depth,mt,$.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,it,F,$.width,$.height,K.depth,0,$.data,0,0);else qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else at?bt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,0,$.width,$.height,K.depth,mt,Rt,$.data):e.texImage3D(i.TEXTURE_2D_ARRAY,it,F,$.width,$.height,K.depth,0,mt,Rt,$.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{at&&St&&e.texStorage2D(i.TEXTURE_2D,Zt,F,nt[0].width,nt[0].height);for(let it=0,ie=nt.length;it<ie;it++)$=nt[it],A.format!==zi?mt!==null?at?bt&&e.compressedTexSubImage2D(i.TEXTURE_2D,it,0,0,$.width,$.height,mt,$.data):e.compressedTexImage2D(i.TEXTURE_2D,it,F,$.width,$.height,0,$.data):qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):at?bt&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,$.width,$.height,mt,Rt,$.data):e.texImage2D(i.TEXTURE_2D,it,F,$.width,$.height,0,mt,Rt,$.data)}else if(A.isDataArrayTexture)if(at){if(St&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Zt,F,K.width,K.height,K.depth),bt)if(A.layerUpdates.size>0){let it=jd(K.width,K.height,A.format,A.type);for(let ie of A.layerUpdates){let Nt=K.data.subarray(ie*it/K.data.BYTES_PER_ELEMENT,(ie+1)*it/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ie,K.width,K.height,1,mt,Rt,Nt)}A.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,mt,Rt,K.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,F,K.width,K.height,K.depth,0,mt,Rt,K.data);else if(A.isData3DTexture)at?(St&&e.texStorage3D(i.TEXTURE_3D,Zt,F,K.width,K.height,K.depth),bt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,mt,Rt,K.data)):e.texImage3D(i.TEXTURE_3D,0,F,K.width,K.height,K.depth,0,mt,Rt,K.data);else if(A.isFramebufferTexture){if(St)if(at)e.texStorage2D(i.TEXTURE_2D,Zt,F,K.width,K.height);else{let it=K.width,ie=K.height;for(let Nt=0;Nt<Zt;Nt++)e.texImage2D(i.TEXTURE_2D,Nt,F,it,ie,0,mt,Rt,null),it>>=1,ie>>=1}}else if(A.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let it=i.canvas;if(it.getAttribute("content")!=="drawable"&&it.setAttribute("content","drawable"),K.hasAttribute("drawable")||K.setAttribute("drawable",""),K.parentNode!==it){it.appendChild(K),u.add(A),it.onpaint=re=>{let mn=re.changedElements;for(let Pi of u)mn.includes(Pi.image)&&(Pi.needsUpdate=!0)},it.requestPaint();return}let ie;try{ie=it.getElementImageDefaultSize(K)}catch(re){if(re.name!=="InvalidStateError")throw re;it.requestPaint();return}let Nt=Math.ceil(ie.width),Tt=Math.ceil(ie.height);if(Nt===0||Tt===0)return;(St||L.__width!==Nt||L.__height!==Tt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Nt,Tt,0,i.RGBA,i.UNSIGNED_BYTE,null),L.__width=Nt,L.__height=Tt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,K,{width:Nt,height:Tt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(nt.length>0){if(at&&St){let it=Kt(nt[0]);e.texStorage2D(i.TEXTURE_2D,Zt,F,it.width,it.height)}for(let it=0,ie=nt.length;it<ie;it++)$=nt[it],at?bt&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,mt,Rt,$):e.texImage2D(i.TEXTURE_2D,it,F,mt,Rt,$);A.generateMipmaps=!1}else if(at){if(St){let it=Kt(K);e.texStorage2D(i.TEXTURE_2D,Zt,F,it.width,it.height)}bt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,mt,Rt,K)}else e.texImage2D(i.TEXTURE_2D,0,F,mt,Rt,K);S(A)&&A.mipmapsAutoUpdate===!0&&v(et),gt.__version=dt.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function Ct(L,A,V){if(A.image.length!==6)return;let et=ge(L,A),j=A.source;e.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+V);let dt=n.get(j);if(j.version!==dt.__version||et===!0){e.activeTexture(i.TEXTURE0+V);let gt=me.getPrimaries(me.workingColorSpace),J=A.colorSpace===As?null:me.getPrimaries(A.colorSpace),K=A.colorSpace===As||gt===J?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let mt=A.isCompressedTexture||A.image[0].isCompressedTexture,Rt=A.image[0]&&A.image[0].isDataTexture,F=[];for(let Tt=0;Tt<6;Tt++)!mt&&!Rt?F[Tt]=y(A.image[Tt],!0,s.maxCubemapSize):F[Tt]=Rt?A.image[Tt].image:A.image[Tt],F[Tt]=Gt(A,F[Tt]);let $=F[0],nt=r.convert(A.format,A.colorSpace),at=r.convert(A.type),St=T(A.internalFormat,nt,at,A.normalized,A.colorSpace),bt=A.isVideoTexture!==!0,Zt=dt.__version===void 0||et===!0,it=j.dataReady,ie=b(A,$);ne(i.TEXTURE_CUBE_MAP,A);let Nt;if(A.isDepthTexture){if(St=_(A.format===is,A.type),Zt)if(bt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,St,$.width,$.height);else for(let Tt=0;Tt<6;Tt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,St,$.width,$.height,0,nt,at,null)}else if(mt){bt&&Zt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ie,St,$.width,$.height);for(let Tt=0;Tt<6;Tt++){Nt=F[Tt].mipmaps;for(let re=0;re<Nt.length;re++){let mn=Nt[re];A.format!==zi?nt!==null?bt?it&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,re,0,0,mn.width,mn.height,nt,mn.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,re,St,mn.width,mn.height,0,mn.data):qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):bt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,re,0,0,mn.width,mn.height,nt,at,mn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,re,St,mn.width,mn.height,0,nt,at,mn.data)}}}else{if(Nt=A.mipmaps,bt&&Zt){Nt.length>0&&ie++;let Tt=Kt(F[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ie,St,Tt.width,Tt.height)}for(let Tt=0;Tt<6;Tt++)if(Rt){bt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,0,0,F[Tt].width,F[Tt].height,nt,at,F[Tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,St,F[Tt].width,F[Tt].height,0,nt,at,F[Tt].data);for(let re=0;re<Nt.length;re++){let Pi=Nt[re].image[Tt].image;bt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,re+1,0,0,Pi.width,Pi.height,nt,at,Pi.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,re+1,St,Pi.width,Pi.height,0,nt,at,Pi.data)}}else{bt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,0,0,nt,at,F[Tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,0,St,nt,at,F[Tt]);for(let re=0;re<Nt.length;re++){let mn=Nt[re];bt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,re+1,0,0,nt,at,mn.image[Tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Tt,re+1,St,nt,at,mn.image[Tt])}}}S(A)&&A.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),dt.__version=j.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function xt(L,A,V,et,j,dt){let gt=r.convert(V.format,V.colorSpace),J=r.convert(V.type),K=T(V.internalFormat,gt,J,V.normalized,V.colorSpace),mt=n.get(A),Rt=n.get(V);if(Rt.__renderTarget=A,!mt.__hasExternalTextures){let F=Math.max(1,A.width>>dt),$=Math.max(1,A.height>>dt);j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?e.texImage3D(j,dt,K,F,$,A.depth,0,gt,J,null):e.texImage2D(j,dt,K,F,$,0,gt,J,null)}e.bindFramebuffer(i.FRAMEBUFFER,L),ft(A)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,et,j,Rt.__webglTexture,0,ze(A)):(j===i.TEXTURE_2D||j>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,et,j,Rt.__webglTexture,dt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function te(L,A,V){if(i.bindRenderbuffer(i.RENDERBUFFER,L),A.depthBuffer){let et=A.depthTexture,j=et&&et.isDepthTexture?et.type:null,dt=_(A.stencilBuffer,j),gt=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ft(A)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ze(A),dt,A.width,A.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,ze(A),dt,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,dt,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,gt,i.RENDERBUFFER,L)}else{let et=A.textures;for(let j=0;j<et.length;j++){let dt=et[j],gt=r.convert(dt.format,dt.colorSpace),J=r.convert(dt.type),K=T(dt.internalFormat,gt,J,dt.normalized,dt.colorSpace);ft(A)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ze(A),K,A.width,A.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,ze(A),K,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,K,A.width,A.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ut(L,A,V){let et=A.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,L),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let j=n.get(A.depthTexture);j.__renderTarget=A;let dt=et?A.depthTexture.image[0]:A.depthTexture.image;(!j.__webglTexture||dt.width!==A.width||dt.height!==A.height)&&(dt.width=A.width,dt.height=A.height,A.depthTexture.needsUpdate=!0),et?vt(A.depthTexture,0):ct(A.depthTexture,0);let gt=j.__webglTexture,J=ze(A),K=et?i.TEXTURE_CUBE_MAP_POSITIVE_X+V:i.TEXTURE_2D,mt=A.depthTexture.format===is?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(A.depthTexture.format===Qi)ft(A)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,mt,K,gt,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,mt,K,gt,0);else if(A.depthTexture.format===is)ft(A)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,mt,K,gt,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,mt,K,gt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ce(L){let A=n.get(L),V=L.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==L.depthTexture){let et=L.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),et){let j=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,et.removeEventListener("dispose",j)};et.addEventListener("dispose",j),A.__depthDisposeCallback=j}A.__boundDepthTexture=et}if(L.depthTexture&&!A.__autoAllocateDepthBuffer)if(V)for(let et=0;et<6;et++)Ut(A.__webglFramebuffer[et],L,et);else L.texture.mipmaps.length>0?Ut(A.__webglFramebuffer[0],L,0):Ut(A.__webglFramebuffer,L,0);else if(V){A.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[et]),A.__webglDepthbuffer[et]===void 0)A.__webglDepthbuffer[et]=i.createRenderbuffer(),te(A.__webglDepthbuffer[et],L,!1);else{let j=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,dt=A.__webglDepthbuffer[et];i.bindRenderbuffer(i.RENDERBUFFER,dt),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,dt)}}else if(L.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=i.createRenderbuffer(),te(A.__webglDepthbuffer,L,!1);else{let j=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,dt=A.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,dt),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,dt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function de(L,A,V){let et=n.get(L);A!==void 0&&xt(et.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&ce(L)}function ve(L){let A=L.texture,V=n.get(L),et=n.get(A);L.addEventListener("dispose",P),w(L);let j=L.textures,dt=L.isWebGLCubeRenderTarget===!0,gt=j.length>1;if(gt||(et.__webglTexture===void 0&&(et.__webglTexture=i.createTexture()),et.__version=A.version,o.memory.textures++),dt){V.__webglFramebuffer=[];for(let J=0;J<6;J++)if(A.mipmaps.length>0){V.__webglFramebuffer[J]=[];for(let K=0;K<A.mipmaps.length;K++)V.__webglFramebuffer[J][K]=i.createFramebuffer()}else V.__webglFramebuffer[J]=i.createFramebuffer()}else{if(A.mipmaps.length>0){V.__webglFramebuffer=[];for(let J=0;J<A.mipmaps.length;J++)V.__webglFramebuffer[J]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(gt)for(let J=0,K=j.length;J<K;J++){let mt=n.get(j[J]);mt.__webglTexture===void 0&&(mt.__webglTexture=i.createTexture(),o.memory.textures++)}if(L.samples>0&&ft(L)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let J=0;J<j.length;J++){let K=j[J];V.__webglColorRenderbuffer[J]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[J]);let mt=r.convert(K.format,K.colorSpace),Rt=r.convert(K.type),F=T(K.internalFormat,mt,Rt,K.normalized,K.colorSpace,L.isXRRenderTarget===!0),$=ze(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,F,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.RENDERBUFFER,V.__webglColorRenderbuffer[J])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),te(V.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(dt){e.bindTexture(i.TEXTURE_CUBE_MAP,et.__webglTexture),ne(i.TEXTURE_CUBE_MAP,A);for(let J=0;J<6;J++)if(A.mipmaps.length>0)for(let K=0;K<A.mipmaps.length;K++)xt(V.__webglFramebuffer[J][K],L,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,K);else xt(V.__webglFramebuffer[J],L,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);S(A)?v(i.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),e.unbindTexture()}else if(gt){for(let J=0,K=j.length;J<K;J++){let mt=j[J],Rt=n.get(mt),F=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(F=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(F,Rt.__webglTexture),ne(F,mt),xt(V.__webglFramebuffer,L,mt,i.COLOR_ATTACHMENT0+J,F,0),S(mt)&&v(F)}e.unbindTexture()}else{let J=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(J=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(J,et.__webglTexture),ne(J,A),A.mipmaps.length>0)for(let K=0;K<A.mipmaps.length;K++)xt(V.__webglFramebuffer[K],L,A,i.COLOR_ATTACHMENT0,J,K);else xt(V.__webglFramebuffer,L,A,i.COLOR_ATTACHMENT0,J,0);S(A)?v(J):A.mipmaps.length>0&&i.texParameteri(J,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),e.unbindTexture()}L.depthBuffer&&ce(L)}function k(L){let A=L.textures;for(let V=0,et=A.length;V<et;V++){let j=A[V];if(S(j)&&j.mipmapsAutoUpdate===!0){let dt=M(L),gt=n.get(j).__webglTexture;e.bindTexture(dt,gt),v(dt),e.unbindTexture()}}}let pn=[];function le(L){if(L.samples>0){if(ft(L)===!1){let A=L.textures,V=L.width,et=L.height,j=i.COLOR_BUFFER_BIT,dt=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,gt=n.get(L),J=A.length>1;if(J)for(let mt=0;mt<A.length;mt++)e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),L.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let mt=0;mt<A.length;mt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(j|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(j|=i.STENCIL_BUFFER_BIT)),J){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,gt.__webglColorRenderbuffer[mt]);let Rt=n.get(A[mt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Rt,0)}i.blitFramebuffer(0,0,V,et,0,0,V,et,j,i.NEAREST),c===!0&&(pn.length=0,pn.push(i.COLOR_ATTACHMENT0+mt),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&pn.push(dt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,pn))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),J)for(let mt=0;mt<A.length;mt++){e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.RENDERBUFFER,gt.__webglColorRenderbuffer[mt]);let Rt=n.get(A[mt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.TEXTURE_2D,Rt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&c){let A=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[A])}}}function ze(L){return Math.min(s.maxSamples,L.samples)}function ft(L){let A=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function ln(L){let A=o.render.frame;h.get(L)!==A&&(h.set(L,A),L.update())}function Gt(L,A){let V=L.colorSpace,et=L.format,j=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||V!==ma&&V!==As&&(me.getTransfer(V)===Ae?(et!==zi||j!==ii)&&qt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Xt("WebGLTextures: Unsupported texture color space:",V)),A}function Kt(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(l.width=L.naturalWidth||L.width,l.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(l.width=L.displayWidth,l.height=L.displayHeight):(l.width=L.width,l.height=L.height),l}this.allocateTextureUnit=Vt,this.resetTextureUnits=q,this.getTextureUnits=ot,this.setTextureUnits=Mt,this.setTexture2D=ct,this.setTexture2DArray=At,this.setTexture3D=Ft,this.setTextureCube=vt,this.rebindTextures=de,this.setupRenderTarget=ve,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=le,this.setupDepthRenderbuffer=ce,this.setupFrameBufferTexture=xt,this.useMultisampledRTT=ft,this.dispose=N}function XT(i,t){function e(n,s=As){let r,o=me.getTransfer(s);if(n===ii)return i.UNSIGNED_BYTE;if(n===yh)return i.UNSIGNED_SHORT_4_4_4_4;if(n===_h)return i.UNSIGNED_SHORT_5_5_5_1;if(n===kd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Bd)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Fd)return i.BYTE;if(n===Od)return i.SHORT;if(n===Mo)return i.UNSIGNED_SHORT;if(n===gh)return i.INT;if(n===ki)return i.UNSIGNED_INT;if(n===pi)return i.FLOAT;if(n===Bi)return i.HALF_FLOAT;if(n===zd)return i.ALPHA;if(n===Vd)return i.RGB;if(n===zi)return i.RGBA;if(n===Qi)return i.DEPTH_COMPONENT;if(n===is)return i.DEPTH_STENCIL;if(n===xh)return i.RED;if(n===vh)return i.RED_INTEGER;if(n===Ys)return i.RG;if(n===Sh)return i.RG_INTEGER;if(n===Mh)return i.RGBA_INTEGER;if(n===ja||n===Qa||n===tc||n===ec)if(o===Ae)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ja)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Qa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===tc)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ec)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ja)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Qa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===tc)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ec)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===bh||n===Th||n===Eh||n===wh)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===bh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Th)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Eh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===wh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ah||n===Ch||n===Rh||n===Ph||n===Ih||n===nc||n===Lh)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ah||n===Ch)return o===Ae?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Rh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ph)return r.COMPRESSED_R11_EAC;if(n===Ih)return r.COMPRESSED_SIGNED_R11_EAC;if(n===nc)return r.COMPRESSED_RG11_EAC;if(n===Lh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Dh||n===Nh||n===Uh||n===Fh||n===Oh||n===kh||n===Bh||n===zh||n===Vh||n===Hh||n===Gh||n===Wh||n===Xh||n===qh)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Dh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Nh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Uh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Fh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Oh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===kh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Bh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===zh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Vh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Hh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Gh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Wh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Xh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===qh)return o===Ae?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Yh||n===$h||n===Zh)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Yh)return o===Ae?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===$h)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Zh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Jh||n===Kh||n===ic||n===jh)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Jh)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Kh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ic)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===jh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Tr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var qT=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,YT=`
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

}`,cp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Pa(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ti({vertexShader:qT,fragmentShader:YT,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ye(new bi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},lp=class extends ts{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,p=null,x=typeof XRWebGLBinding<"u",m=new cp,g={},y=e.getContextAttributes(),S=null,v=null,M=[],T=[],_=new tt,b=null,w=null,E=new On;E.viewport=new qe;let I=new On;I.viewport=new qe;let P=[E,I],D=new ph,U=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let ct=M[Y];return ct===void 0&&(ct=new uo,M[Y]=ct),ct.getTargetRaySpace()},this.getControllerGrip=function(Y){let ct=M[Y];return ct===void 0&&(ct=new uo,M[Y]=ct),ct.getGripSpace()},this.getHand=function(Y){let ct=M[Y];return ct===void 0&&(ct=new uo,M[Y]=ct),ct.getHandSpace()};function B(Y){let ct=T.indexOf(Y.inputSource);if(ct===-1)return;let At=M[ct];At!==void 0&&(At.update(Y.inputSource,Y.frame,l||o),At.dispatchEvent({type:Y.type,data:Y.inputSource}))}function z(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",Z);for(let Y=0;Y<M.length;Y++){let ct=T[Y];ct!==null&&(T[Y]=null,M[Y].disconnect(ct))}U=null,N=null,m.reset();for(let Y in g)delete g[Y];if(t.setRenderTarget(S),d=null,f=null,u=null,s=null,v=null,Vt.stop(),n.isPresenting=!1,t.setPixelRatio(b),t.setSize(_.width,_.height,!1),w!==null){let Y=w.camera;Y.fov=w.fov,Y.zoom=w.zoom,Y.updateProjectionMatrix(),w=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&qt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&qt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(S=t.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",z),s.addEventListener("inputsourceschange",Z),y.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let At=null,Ft=null,vt=null;y.depth&&(vt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,At=y.stencil?is:Qi,Ft=y.stencil?Tr:ki);let Ot={colorFormat:e.RGBA8,depthFormat:vt,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Ot),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),v=new ui(f.textureWidth,f.textureHeight,{format:zi,type:ii,depthTexture:new bs(f.textureWidth,f.textureHeight,Ft,void 0,void 0,void 0,void 0,void 0,void 0,At),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let At={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,At),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new ui(d.framebufferWidth,d.framebufferHeight,{format:zi,type:ii,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Vt.setContext(s),Vt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Z(Y){for(let ct=0;ct<Y.removed.length;ct++){let At=Y.removed[ct],Ft=T.indexOf(At);Ft>=0&&(T[Ft]=null,M[Ft].disconnect(At))}for(let ct=0;ct<Y.added.length;ct++){let At=Y.added[ct],Ft=T.indexOf(At);if(Ft===-1){for(let Ot=0;Ot<M.length;Ot++)if(Ot>=T.length){T.push(At),Ft=Ot;break}else if(T[Ot]===null){T[Ot]=At,Ft=Ot;break}if(Ft===-1)break}let vt=M[Ft];vt&&vt.connect(At)}}function W(Y,ct){ct===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(ct.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let ct=Y.near,At=Y.far;m.texture!==null&&(m.depthNear>0&&(ct=m.depthNear),m.depthFar>0&&(At=m.depthFar)),D.near=I.near=E.near=ct,D.far=I.far=E.far=At,(U!==D.near||N!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),U=D.near,N=D.far),D.layers.mask=Y.layers.mask|6,E.layers.mask=D.layers.mask&-5,I.layers.mask=D.layers.mask&-3;let Ft=Y.parent,vt=D.cameras;W(D,Ft);for(let Ot=0;Ot<vt.length;Ot++)W(vt[Ot],Ft);D.projectionMatrix.copy(E.projectionMatrix),D.projectionMatrixInverse.copy(E.projectionMatrixInverse),w===null&&Y.isPerspectiveCamera&&(w={camera:Y,fov:Y.fov,zoom:Y.zoom}),q(Y,D,Ft)};function q(Y,ct,At){At===null?Y.matrix.copy(ct.matrixWorld):(Y.matrix.copy(At.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(ct.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(ct.projectionMatrix),Y.projectionMatrixInverse.copy(ct.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Vl*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(Y){c=Y,f!==null&&(f.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(D)},this.getCameraTexture=function(Y){return g[Y]};let ot=null;function Mt(Y,ct){if(h=ct.getViewerPose(l||o),p=ct,h!==null){let At=h.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let Ft=!1;At.length!==D.cameras.length&&(D.cameras.length=0,Ft=!0);for(let Bt=0;Bt<At.length;Bt++){let ne=At[Bt],ge=null;if(d!==null)ge=d.getViewport(ne);else{let pt=u.getViewSubImage(f,ne);ge=pt.viewport,Bt===0&&(t.setRenderTargetTextures(v,pt.colorTexture,pt.depthStencilTexture),t.setRenderTarget(v))}let Q=P[Bt];Q===void 0&&(Q=new On,Q.layers.enable(Bt),Q.viewport=new qe,P[Bt]=Q),Q.matrix.fromArray(ne.transform.matrix),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.projectionMatrix.fromArray(ne.projectionMatrix),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert(),Q.viewport.set(ge.x,ge.y,ge.width,ge.height),Bt===0&&(D.matrix.copy(Q.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Ft===!0&&D.cameras.push(Q)}let vt=s.enabledFeatures;if(vt&&vt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let Bt=u.getDepthInformation(At[0]);Bt&&Bt.isValid&&Bt.texture&&m.init(Bt,s.renderState)}if(vt&&vt.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let Bt=0;Bt<At.length;Bt++){let ne=At[Bt].camera;if(ne){let ge=g[ne];ge||(ge=new Pa,g[ne]=ge);let Q=u.getCameraImage(ne);ge.sourceTexture=Q}}}}for(let At=0;At<M.length;At++){let Ft=T[At],vt=M[At];Ft!==null&&vt!==void 0&&vt.update(Ft,ct,l||o)}ot&&ot(Y,ct),ct.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ct}),p=null}let Vt=new Ty;Vt.setAnimationLoop(Mt),this.setAnimationLoop=function(Y){ot=Y},this.dispose=function(){}}},$T=new Ht,Ny=new jt;Ny.set(-1,0,0,0,1,0,0,0,1);function ZT(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Zd(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,y,S,v){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),u(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,v)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?c(m,g,y,S):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Mn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Mn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let y=t.get(g),S=y.envMap,v=y.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4($T.makeRotationFromEuler(v)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Ny),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,y,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=S*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function u(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Mn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){let y=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function JT(i,t,e,n){let s={},r={};function o(y,S){let v=S.program;n.uniformBlockBinding(y,v,s[y.id])}function a(y,S){let v=s[y.id];v===void 0&&(p(y),v=c(y),s[y.id]=v,y.addEventListener("dispose",m));let M=S.program;n.updateUBOMapping(y,M);let T=t.render.frame;r[y.id]!==T&&(l(y),r[y.id]=T)}function c(y){let S=i.createBuffer(),v=y.__size,M=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,v,M),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function l(y){let S=s[y.id],v=y.uniforms,M=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let T=0,_=v.length;T<_;T++){let b=v[T];if(Array.isArray(b))for(let w=0,E=b.length;w<E;w++)h(b[w],T,w,M);else h(b,T,0,M)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,S,v,M){if(f(y,S,v,M)===!0){let T=y.__offset,_=y.value;if(Array.isArray(_)){let b=0;for(let w=0;w<_.length;w++){let E=_[w],I=x(E,!0);u(E,y.__data,b),b+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,T,y.__data)}}function u(y,S,v){typeof y=="number"||typeof y=="boolean"?S[v]=y:y.isMatrix3?(S[v]=y.elements[0],S[v+1]=y.elements[1],S[v+2]=y.elements[2],S[v+3]=0,S[v+4]=y.elements[3],S[v+5]=y.elements[4],S[v+6]=y.elements[5],S[v+7]=0,S[v+8]=y.elements[6],S[v+9]=y.elements[7],S[v+10]=y.elements[8],S[v+11]=0):ArrayBuffer.isView(y)?S.set(y.subarray(0,S.length-v),v):y.toArray(S,v)}function f(y,S,v,M){let T=y.value,_=S+"_"+v;if(Array.isArray(T)){M[_]===void 0&&(M[_]=[]);let b=M[_],w=!1;for(let E=0;E<T.length;E++)d(T[E],b,E)===!0&&(w=!0);return w}return d(T,M,_)}function d(y,S,v){if(S[v]===void 0)return typeof y=="number"||typeof y=="boolean"?S[v]=y:ArrayBuffer.isView(y)?S[v]=y.slice():S[v]=y.clone(),!0;{let M=S[v];if(typeof y=="number"||typeof y=="boolean"){if(M!==y)return S[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(M.equals(y)===!1)return M.copy(y),!0}}return!1}function p(y){let S=y.uniforms,v=0,M=16;for(let _=0,b=S.length;_<b;_++){let w=Array.isArray(S[_])?S[_]:[S[_]];for(let E=0,I=w.length;E<I;E++){let P=w[E],D=Array.isArray(P.value)?P.value:[P.value],U=Array.isArray(S[_])||Array.isArray(P.value),N=v;for(let z=0,Z=D.length;z<Z;z++){let W=D[z],q=x(W,U),ot=v%M,Mt=ot%q.boundary,Vt=ot+Mt;v+=Mt,Vt!==0&&M-Vt<q.storage&&(v+=M-Vt),z===0&&(N=v),v+=q.storage}let B=P.type==="int"?Int32Array:P.type==="uint"?Uint32Array:Float32Array;P.__data=new B((v-N)/Float32Array.BYTES_PER_ELEMENT),P.__offset=N}}let T=v%M;return T>0&&(v+=M-T),y.__size=v,y.__cache={},this}function x(y,S){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?qt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):qt("WebGLRenderer: Unsupported uniform value type.",y),S===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function m(y){let S=y.target;S.removeEventListener("dispose",m),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function g(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:o,update:a,dispose:g}}var KT=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ss=null;function jT(){return ss===null&&(ss=new Ta(KT,16,16,Ys,Bi),ss.name="DFG_LUT",ss.minFilter=qn,ss.magFilter=qn,ss.wrapS=Ki,ss.wrapT=Ki,ss.generateMipmaps=!1,ss.needsUpdate=!0),ss}var ou=class{constructor(t={}){let{canvas:e=Xg(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=ii}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let x=d,m=new Set([Mh,Sh,vh]),g=new Set([ii,ki,Mo,Tr,yh,_h]),y=new Uint32Array(4),S=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[],intensity:[]},M=null,T=null,_=[],b=[],w=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ei,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,I=!1,P=null,D=null,U=null,N=null;this._outputColorSpace=Wn;let B=0,z=0,Z=null,W=-1,q=null,ot=new qe,Mt=new qe,Vt=null,Y=new Wt(0),ct=0,At=e.width,Ft=e.height,vt=1,Ot=null,Be=null,Bt=new qe(0,0,At,Ft),ne=new qe(0,0,At,Ft),ge=!1,Q=new zs,pt=new Xl,lt=!1,Ct=!1,xt=new Ht,te=new R,Ut=new qe,ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},de=!1;function ve(){return Z===null?vt:1}let k=n;function pn(C,O){return e.getContext(C,O)}let le,ze,ft,ln,Gt,Kt,L,A,V,et,j,dt,gt,J,K,mt,Rt,F,$,nt,at,St,bt;try{let C={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ie,!1),e.addEventListener("webglcontextrestored",Nt,!1),e.addEventListener("webglcontextcreationerror",Tt,!1),k===null){let O="webgl2";if(k=pn(O,C),k===null)throw pn(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Zt()}catch(C){throw e.removeEventListener("webglcontextlost",ie,!1),e.removeEventListener("webglcontextrestored",Nt,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),Xt("WebGLRenderer: "+C.message),C}function Zt(){le=new l1(k),le.init(),at=new XT(k,le),ze=new jb(k,le,t,at),ft=new GT(k,le),ze.reversedDepthBuffer&&f&&ft.buffers.depth.setReversed(!0),D=k.createFramebuffer(),U=k.createFramebuffer(),N=k.createFramebuffer(),ln=new f1(k),Gt=new RT,Kt=new WT(k,le,ft,Gt,ze,at,ln),L=new c1(E),A=new uS(k),St=new Jb(k,A),V=new h1(k,A,ln,St),et=new p1(k,V,A,St,ln),F=new d1(k,ze,Kt),K=new Qb(Gt),j=new CT(E,L,le,ze,St,K),dt=new ZT(E,Gt),gt=new IT,J=new OT(le),Rt=new Zb(E,L,ft,et,p,c),mt=new HT(E,et,ze),bt=new JT(k,ln,ze,ft),$=new Kb(k,le,ln),nt=new u1(k,le,ln),ln.programs=j.programs,E.capabilities=ze,E.extensions=le,E.properties=Gt,E.renderLists=gt,E.shadowMap=mt,E.state=ft,E.info=ln}x!==ii&&(w=new g1(x,e.width,e.height,a,s,r));let it=new lp(E,k);this.xr=it,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let C=le.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=le.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return vt},this.setPixelRatio=function(C){C===void 0||C===vt||(vt=C,this.setSize(At,Ft,!1))},this.getSize=function(C){return C.set(At,Ft)},this.setSize=function(C,O,X=!0){if(it.isPresenting){qt("WebGLRenderer: Can't change size while VR device is presenting.");return}At=C,Ft=O,e.width=Math.floor(C*vt),e.height=Math.floor(O*vt),X===!0&&(e.style.width=C+"px",e.style.height=O+"px"),w!==null&&w.setSize(e.width,e.height),this.setViewport(0,0,C,O)},this.getDrawingBufferSize=function(C){return C.set(At*vt,Ft*vt).floor()},this.setDrawingBufferSize=function(C,O,X){At=C,Ft=O,vt=X,e.width=Math.floor(C*X),e.height=Math.floor(O*X),w!==null&&w.setSize(e.width,e.height),this.setViewport(0,0,C,O)},this.setEffects=function(C){if(x===ii){Xt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(C){for(let O=0;O<C.length;O++)if(C[O].isOutputPass===!0){qt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}w.setEffects(C||[])},this.getCurrentViewport=function(C){return C.copy(ot)},this.getViewport=function(C){return C.copy(Bt)},this.setViewport=function(C,O,X,H){C.isVector4?Bt.set(C.x,C.y,C.z,C.w):Bt.set(C,O,X,H),ft.viewport(ot.copy(Bt).multiplyScalar(ve()).round())},this.getScissor=function(C){return C.copy(ne)},this.setScissor=function(C,O,X,H){C.isVector4?ne.set(C.x,C.y,C.z,C.w):ne.set(C,O,X,H),ft.scissor(Mt.copy(ne).multiplyScalar(ve()).round())},this.getScissorTest=function(){return ge},this.setScissorTest=function(C){ft.setScissorTest(ge=C)},this.setOpaqueSort=function(C){Ot=C},this.setTransparentSort=function(C){Be=C},this.getClearColor=function(C){return C.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor(...arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha(...arguments)},this.clear=function(C=!0,O=!0,X=!0){let H=0;if(C){let G=!1;if(Z!==null){let yt=Z.texture.format;G=m.has(yt)}if(G){let yt=Z.texture.type,Pt=g.has(yt),_t=Rt.getClearColor(),wt=Rt.getClearAlpha(),kt=_t.r,Jt=_t.g,pe=_t.b;Pt?(y[0]=kt,y[1]=Jt,y[2]=pe,y[3]=wt,k.clearBufferuiv(k.COLOR,0,y)):(S[0]=kt,S[1]=Jt,S[2]=pe,S[3]=wt,k.clearBufferiv(k.COLOR,0,S))}else H|=k.COLOR_BUFFER_BIT}O&&(H|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(H|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&k.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(C){C.setRenderer(this),P=C},this.dispose=function(){e.removeEventListener("webglcontextlost",ie,!1),e.removeEventListener("webglcontextrestored",Nt,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),w!==null&&w.dispose(),Rt.dispose(),gt.dispose(),J.dispose(),Kt.dispose(),Gt.dispose(),L.dispose(),et.dispose(),V.dispose(),St.dispose(),bt.dispose(),j.dispose(),it.dispose(),it.removeEventListener("sessionstart",_0),it.removeEventListener("sessionend",x0),cr.stop()};function ie(C){C.preventDefault(),qd("WebGLRenderer: Context Lost."),I=!0}function Nt(){qd("WebGLRenderer: Context Restored."),I=!1;let C=ln.autoReset,O=mt.enabled,X=mt.autoUpdate,H=mt.needsUpdate,G=mt.type;Zt(),ln.autoReset=C,mt.enabled=O,mt.autoUpdate=X,mt.needsUpdate=H,mt.type=G}function Tt(C){Xt("WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function re(C){let O=C.target;O.removeEventListener("dispose",re),mn(O)}function mn(C){Pi(C),Gt.remove(C)}function Pi(C){let O=Gt.get(C).programs;O!==void 0&&(O.forEach(function(X){j.releaseProgram(X)}),(C.isShaderMaterial||C.isNodeMaterial)&&j.releaseShaderCache(C))}this.renderBufferDirect=function(C,O,X,H,G,yt){O===null&&(O=ce);let Pt=G.isMesh&&G.matrixWorld.determinantAffine()<0,_t=Vx(C,O,X,H,G);ft.setMaterial(H,Pt);let wt=X.index,kt=1;if(H.wireframe===!0){if(wt=V.getWireframeAttribute(X),wt===void 0)return;kt=2}let Jt=X.drawRange,pe=X.attributes.position,Dt=Jt.start*kt,he=(Jt.start+Jt.count)*kt;yt!==null&&(Dt=Math.max(Dt,yt.start*kt),he=Math.min(he,(yt.start+yt.count)*kt)),wt!==null?(Dt=Math.max(Dt,0),he=Math.min(he,wt.count)):pe!=null&&(Dt=Math.max(Dt,0),he=Math.min(he,pe.count));let hn=he-Dt;if(hn<0||hn===1/0)return;St.setup(G,H,_t,X,wt);let Xe,Ve=$;if(wt!==null&&(Xe=A.get(wt),Ve=nt,Ve.setIndex(Xe)),G.isMesh)H.wireframe===!0?(ft.setLineWidth(H.wireframeLinewidth*ve()),Ve.setMode(k.LINES)):Ve.setMode(k.TRIANGLES);else if(G.isLine){let Dn=H.linewidth;Dn===void 0&&(Dn=1),ft.setLineWidth(Dn*ve()),G.isLineSegments?Ve.setMode(k.LINES):G.isLineLoop?Ve.setMode(k.LINE_LOOP):Ve.setMode(k.LINE_STRIP)}else G.isPoints?Ve.setMode(k.POINTS):G.isSprite&&Ve.setMode(k.TRIANGLES);if(G.isBatchedMesh)if(le.get("WEBGL_multi_draw"))Ve.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let Dn=G._multiDrawStarts,It=G._multiDrawCounts,Gn=G._multiDrawCount,be=wt?A.get(wt).bytesPerElement:1,lr=Gt.get(H).currentProgram.getUniforms();for(let Nn=0;Nn<Gn;Nn++)lr.setValue(k,"_gl_DrawID",Nn),Ve.render(Dn[Nn]/be,It[Nn])}else if(G.isInstancedMesh)Ve.renderInstances(Dt,hn,G.count);else if(X.isInstancedBufferGeometry){let Dn=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,It=Math.min(X.instanceCount,Dn);Ve.renderInstances(Dt,hn,It)}else Ve.render(Dt,hn)};function y0(C,O,X,H){P!==null&&C.isNodeMaterial&&P.setObject(H,C),lt===!0&&K.setState(C,X,!1),C.transparent===!0&&C.side===kn&&C.forceSinglePass===!1?(C.side=Mn,C.needsUpdate=!0,ia(C,O,H),C.side=Oi,C.needsUpdate=!0,ia(C,O,H),C.side=kn):ia(C,O,H)}this.compile=function(C,O,X=null){X===null&&(X=C),P!==null&&P.renderStart(C,O,X),T=J.get(X),T.init(O),b.push(T),X.traverseVisible(function(G){G.isLight&&G.layers.test(O.layers)&&(T.pushLight(G),G.castShadow&&T.pushShadow(G))}),C!==X&&C.traverseVisible(function(G){G.isLight&&G.layers.test(O.layers)&&(T.pushLight(G),G.castShadow&&T.pushShadow(G))}),T.setupLights(),P!==null&&P.updateLights(T.state.lightsArray),Ct=this.localClippingEnabled,lt=K.init(this.clippingPlanes,Ct),lt===!0&&K.setGlobalState(this.clippingPlanes,O),P!==null&&mt.render(T.state.shadowsArray,X,O);let H=new Set;return C.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let yt=G.material;if(yt)if(Array.isArray(yt))for(let Pt=0;Pt<yt.length;Pt++){let _t=yt[Pt];y0(_t,X,O,G),H.add(_t)}else y0(yt,X,O,G),H.add(yt)}),T=b.pop(),P!==null&&P.renderEnd(),H},this.compileAsync=function(C,O,X=null){let H=this.compile(C,O,X);return new Promise(G=>{function yt(){if(H.forEach(function(Pt){let wt=Gt.get(Pt).currentProgram;(wt===void 0||wt.isReady())&&H.delete(Pt)}),H.size===0){G(C);return}setTimeout(yt,10)}le.get("KHR_parallel_shader_compile")!==null?yt():setTimeout(yt,10)})};let If=null;function Bx(C){If&&If(C)}function _0(){cr.stop()}function x0(){cr.start()}let cr=new Ty;cr.setAnimationLoop(Bx),typeof self<"u"&&cr.setContext(self),this.setAnimationLoop=function(C){If=C,it.setAnimationLoop(C),C===null?cr.stop():cr.start()},it.addEventListener("sessionstart",_0),it.addEventListener("sessionend",x0),this.render=function(C,O){if(O!==void 0&&O.isCamera!==!0){Xt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;P!==null&&P.renderStart(C,O);let X=it.enabled===!0&&it.isPresenting===!0,H=w!==null&&(Z===null||X)&&w.begin(E,Z);if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(it.cameraAutoUpdate===!0&&it.updateCamera(O),O=it.getCamera()),C.isScene===!0&&C.onBeforeRender(E,C,O,Z),T=J.get(C,b.length),T.init(O),T.state.textureUnits=Kt.getTextureUnits(),b.push(T),xt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?pt.setFromArrayCamera(O):Q.setFromProjectionMatrix(xt,vi,O.reversedDepth),Ct=this.localClippingEnabled,lt=K.init(this.clippingPlanes,Ct),M=gt.get(C,_.length),M.init(),_.push(M),this.info.render.frame++,it.enabled===!0&&it.isPresenting===!0){let Pt=E.xr.getDepthSensingMesh();Pt!==null&&Lf(Pt,O,-1/0,E.sortObjects)}Lf(C,O,0,E.sortObjects),M.finish(),P!==null&&P.updateLights(T.state.lightsArray),E.sortObjects===!0&&M.sort(Ot,Be),de=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,de&&Rt.addToRenderList(M,C),this.info.autoReset===!0&&this.info.reset(),lt===!0&&K.beginShadows();let G=T.state.shadowsArray;if(mt.render(G,C,O),lt===!0&&K.endShadows(),(H&&w.hasRenderPass())===!1){let Pt=M.opaque,_t=M.transmissive;if(T.setupLights(),O.isArrayCamera){let wt=O.cameras;if(_t.length>0)for(let kt=0,Jt=wt.length;kt<Jt;kt++){let pe=wt[kt];S0(Pt,_t,C,pe)}de&&Rt.render(C);for(let kt=0,Jt=wt.length;kt<Jt;kt++){let pe=wt[kt];v0(M,C,pe,pe.viewport)}}else _t.length>0&&S0(Pt,_t,C,O),de&&Rt.render(C),v0(M,C,O)}Z!==null&&z===0&&(Kt.updateMultisampleRenderTarget(Z),Kt.updateRenderTargetMipmap(Z)),H&&w.end(E),C.isScene===!0&&C.onAfterRender(E,C,O),St.resetDefaultState(),W=-1,q=null,b.pop(),b.length>0?(T=b[b.length-1],Kt.setTextureUnits(T.state.textureUnits),lt===!0&&K.setGlobalState(E.clippingPlanes,T.state.camera)):T=null,_.pop(),_.length>0?M=_[_.length-1]:M=null,P!==null&&P.renderEnd()};function Lf(C,O,X,H){if(C.visible===!1)return;if(C.layers.test(O.layers)){if(C.isGroup)X=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(O);else if(C.isLight)T.pushLight(C),C.castShadow&&T.pushShadow(C);else if(C.isSprite){let Pt=O.isArrayCamera?pt:Q;if(!C.frustumCulled||C.intersectsFrustum(Pt)){H&&Ut.setFromMatrixPosition(C.matrixWorld).applyMatrix4(xt);let _t=et.update(C),wt=C.material;wt.visible&&M.push(C,_t,wt,X,Ut.z,null,O)}}else if(C.isMesh||C.isLine||C.isPoints){let Pt=O.isArrayCamera?pt:Q;if(!C.frustumCulled||C.intersectsFrustum(Pt)){let _t=et.update(C),wt=C.material;if(H&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),Ut.copy(C.boundingSphere.center)):(_t.boundingSphere===null&&_t.computeBoundingSphere(),Ut.copy(_t.boundingSphere.center)),Ut.applyMatrix4(C.matrixWorld).applyMatrix4(xt)),Array.isArray(wt)){let kt=_t.groups;for(let Jt=0,pe=kt.length;Jt<pe;Jt++){let Dt=kt[Jt],he=wt[Dt.materialIndex];he&&he.visible&&M.push(C,_t,he,X,Ut.z,Dt,O)}}else wt.visible&&M.push(C,_t,wt,X,Ut.z,null,O)}}}let yt=C.children;for(let Pt=0,_t=yt.length;Pt<_t;Pt++)Lf(yt[Pt],O,X,H)}function v0(C,O,X,H){let{opaque:G,transmissive:yt,transparent:Pt}=C;T.setupLightsView(X),lt===!0&&K.setGlobalState(E.clippingPlanes,X),H&&ft.viewport(ot.copy(H)),G.length>0&&Zc(G,O,X),yt.length>0&&Zc(yt,O,X),Pt.length>0&&Zc(Pt,O,X),ft.buffers.depth.setTest(!0),ft.buffers.depth.setMask(!0),ft.buffers.color.setMask(!0),ft.setPolygonOffset(!1)}function S0(C,O,X,H){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[H.id]===void 0){let Dt=le.has("EXT_color_buffer_half_float")||le.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[H.id]=new ui(1,1,{generateMipmaps:!0,type:Dt?Bi:ii,minFilter:br,samples:Math.max(4,ze.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:me.workingColorSpace})}let yt=T.state.transmissionRenderTarget[H.id],Pt=H.viewport||ot;yt.setSize(Pt.z*E.transmissionResolutionScale,Pt.w*E.transmissionResolutionScale);let _t=E.getRenderTarget(),wt=E.getActiveCubeFace(),kt=E.getActiveMipmapLevel();E.setRenderTarget(yt),E.getClearColor(Y),ct=E.getClearAlpha(),ct<1&&E.setClearColor(16777215,.5),E.clear(),de&&Rt.render(X);let Jt=E.toneMapping;E.toneMapping=Ei;let pe=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),T.setupLightsView(H),lt===!0&&K.setGlobalState(E.clippingPlanes,H),Zc(C,X,H),Kt.updateMultisampleRenderTarget(yt),Kt.updateRenderTargetMipmap(yt),le.has("WEBGL_multisampled_render_to_texture")===!1){let Dt=!1;for(let he=0,hn=O.length;he<hn;he++){let Xe=O[he],{object:Ve,geometry:Dn,material:It,group:Gn}=Xe;if(It.side===kn&&Ve.layers.test(H.layers)){let be=It.side;It.side=Mn,It.needsUpdate=!0,M0(Ve,X,H,Dn,It,Gn),It.side=be,It.needsUpdate=!0,Dt=!0}}Dt===!0&&(Kt.updateMultisampleRenderTarget(yt),Kt.updateRenderTargetMipmap(yt))}E.setRenderTarget(_t,wt,kt),E.setClearColor(Y,ct),pe!==void 0&&(H.viewport=pe),E.toneMapping=Jt}function Zc(C,O,X){let H=O.isScene===!0?O.overrideMaterial:null;for(let G=0,yt=C.length;G<yt;G++){let Pt=C[G],{object:_t,geometry:wt,group:kt}=Pt,Jt=Pt.material;Jt.allowOverride===!0&&H!==null&&(Jt=H),_t.layers.test(X.layers)&&M0(_t,O,X,wt,Jt,kt)}}function M0(C,O,X,H,G,yt){P!==null&&G.isNodeMaterial&&P.setObject(C,G),C.onBeforeRender(E,O,X,H,G,yt),C.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),G.onBeforeRender(E,O,X,H,C,yt),G.transparent===!0&&G.side===kn&&G.forceSinglePass===!1?(G.side=Mn,G.needsUpdate=!0,E.renderBufferDirect(X,O,H,G,C,yt),G.side=Oi,G.needsUpdate=!0,E.renderBufferDirect(X,O,H,G,C,yt),G.side=kn):E.renderBufferDirect(X,O,H,G,C,yt),C.onAfterRender(E,O,X,H,G,yt)}function b0(C){let O=0;for(let X of C)X.texture!==null&&O++;return O}function ia(C,O,X){O.isScene!==!0&&(O=ce);let H=Gt.get(C),G=T.state.lights,yt=T.state.shadowsArray,Pt=G.state.version,_t=j.getParameters(C,G.state,yt,O,X,T.state.lightProbeGridArray),wt=j.getProgramCacheKey(_t),kt=H.programs;H.environment=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?O.environment:null,H.fog=O.fog;let Jt=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap;H.envMap=L.get(C.envMap||H.environment,Jt),H.envMapRotation=H.environment!==null&&C.envMap===null?O.environmentRotation:C.envMapRotation,kt===void 0&&(C.addEventListener("dispose",re),kt=new Map,H.programs=kt,H.programVariants=new Map);let pe=kt.get(wt);if(pe!==void 0){if(H.currentProgram===pe&&H.lightsStateVersion===Pt)return E0(C,_t),pe}else _t.uniforms=j.getUniforms(C),P!==null&&C.isNodeMaterial&&P.build(C,X,_t),C.onBeforeCompile(_t,E),pe=j.acquireProgram(_t,wt),kt.set(wt,pe),H.uniforms=_t.uniforms;let Dt=H.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Dt.clippingPlanes=K.uniform),E0(C,_t),H.needsLights=Gx(C),H.lightsStateVersion=Pt,H.needsLights&&(Dt.ambientLightColor.value=G.state.ambient,Dt.sunLights.value=G.state.sun,Dt.sunLightShadows.value=G.state.sunShadow,Dt.directionalLights.value=G.state.directional,Dt.directionalLightShadows.value=G.state.directionalShadow,Dt.spotLights.value=G.state.spot,Dt.spotLightShadows.value=G.state.spotShadow,Dt.rectAreaLights.value=G.state.rectArea,Dt.ltc_1.value=G.state.rectAreaLTC1,Dt.ltc_2.value=G.state.rectAreaLTC2,Dt.pointLights.value=G.state.point,Dt.pointLightShadows.value=G.state.pointShadow,Dt.hemisphereLights.value=G.state.hemi,Dt.sunShadowMatrix.value=G.state.sunShadowMatrix,Dt.sunShadowCascade.value=G.state.sunShadowCascade,Dt.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Dt.spotLightMatrix.value=G.state.spotLightMatrix,Dt.spotLightMap.value=G.state.spotLightMap,Dt.pointShadowMatrix.value=G.state.pointShadowMatrix),H.numLightProbeGrids=b0(T.state.lightProbeGridArray),H.currentProgram=pe,H.uniformsList=null,pe}function zx(C,O,X,H,G){let yt=Gt.get(C),Pt=yt.currentProgram.id+","+H+","+G,_t=yt.programVariants.get(Pt);return _t===void 0?(_t=ia(C,O,X),yt.programVariants.set(Pt,_t)):(yt.currentProgram=_t,yt.uniformsList=null,yt.outputColorSpace=H,yt.toneMapping=G),_t}function T0(C){if(C.uniformsList===null){let O=C.currentProgram.getUniforms();C.uniformsList=To.seqWithValue(O.seq,C.uniforms)}return C.uniformsList}function E0(C,O){let X=Gt.get(C);X.outputColorSpace=O.outputColorSpace,X.batching=O.batching,X.batchingColor=O.batchingColor,X.instancing=O.instancing,X.instancingColor=O.instancingColor,X.instancingMorph=O.instancingMorph,X.skinning=O.skinning,X.morphTargets=O.morphTargets,X.morphNormals=O.morphNormals,X.morphColors=O.morphColors,X.morphTargetsCount=O.morphTargetsCount,X.numClippingPlanes=O.numClippingPlanes,X.numIntersection=O.numClipIntersection,X.vertexAlphas=O.vertexAlphas,X.vertexTangents=O.vertexTangents,X.toneMapping=O.toneMapping}function Vx(C,O,X,H,G){O.isScene!==!0&&(O=ce),Kt.resetTextureUnits();let yt=O.fog,Pt=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?O.environment:null,_t=Z===null?E.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:me.workingColorSpace,wt=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,kt=L.get(H.envMap||Pt,wt),Jt=H.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,pe=!!X.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Dt=!!X.morphAttributes.position,he=!!X.morphAttributes.normal,hn=!!X.morphAttributes.color,Xe=Ei;H.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(Xe=E.toneMapping);let Ve=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Dn=Ve!==void 0?Ve.length:0,It=Gt.get(H),Gn=T.state.lights;if(lt===!0&&(Ct===!0||C!==q)){let Je=C===q&&H.id===W;K.setState(H,C,Je)}let be=!1,lr=!1;H.version===It.__version?It.needsLights&&It.lightsStateVersion!==Gn.state.version||G.isBatchedMesh&&It.batching===!1||!G.isBatchedMesh&&It.batching===!0||G.isBatchedMesh&&It.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&It.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&It.instancing===!1||!G.isInstancedMesh&&It.instancing===!0||G.isSkinnedMesh&&It.skinning===!1||!G.isSkinnedMesh&&It.skinning===!0||G.isInstancedMesh&&It.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&It.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&It.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&It.instancingMorph===!1&&G.morphTexture!==null||It.envMap!==kt||H.fog===!0&&It.fog!==yt||It.numClippingPlanes!==void 0&&(It.numClippingPlanes!==K.numPlanes||It.numIntersection!==K.numIntersection)||It.vertexAlphas!==Jt||It.vertexTangents!==pe||It.morphTargets!==Dt||It.morphNormals!==he||It.morphColors!==hn||It.morphTargetsCount!==Dn||It.numLightProbeGrids!==b0(T.state.lightProbeGridArray)?be=!0:(It.outputColorSpace!==_t||It.toneMapping!==Xe)&&(lr=!0):(be=!0,It.__version=H.version);let Nn=It.currentProgram;(be===!0||lr===!0)&&(Nn=lr===!0?zx(H,O,G,_t,Xe):ia(H,O,G),P&&H.isNodeMaterial&&P.onUpdateProgram(H,Nn,It));let Jc=!1,Us=!1,hr=!1,xe=Nn.getUniforms(),wn=It.uniforms;if(ft.useProgram(Nn.program)&&(Jc=!0,Us=!0,hr=!0),H.id!==W&&(W=H.id,Us=!0),Jc||q!==C){ft.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),xe.setValue(k,"projectionMatrix",C.projectionMatrix),xe.setValue(k,"viewMatrix",C.matrixWorldInverse);let Sn=xe.map.cameraPosition;Sn!==void 0&&Sn.setValue(k,te.setFromMatrixPosition(C.matrixWorld)),ze.logarithmicDepthBuffer&&xe.setValue(k,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&xe.setValue(k,"isOrthographic",C.isOrthographicCamera===!0),q!==C&&(q=C,Us=!0,hr=!0)}if(It.needsLights&&(Gn.state.sunShadowMap.length>0&&xe.setValue(k,"sunShadowMap",Gn.state.sunShadowMap,Kt),Gn.state.directionalShadowMap.length>0&&xe.setValue(k,"directionalShadowMap",Gn.state.directionalShadowMap,Kt),Gn.state.spotShadowMap.length>0&&xe.setValue(k,"spotShadowMap",Gn.state.spotShadowMap,Kt),Gn.state.pointShadowMap.length>0&&xe.setValue(k,"pointShadowMap",Gn.state.pointShadowMap,Kt)),G.isSkinnedMesh){xe.setOptional(k,G,"bindMatrix"),xe.setOptional(k,G,"bindMatrixInverse");let Je=G.skeleton;Je&&(Je.boneTexture===null&&Je.computeBoneTexture(),xe.setValue(k,"boneTexture",Je.boneTexture,Kt))}G.isBatchedMesh&&(xe.setOptional(k,G,"batchingTexture"),xe.setValue(k,"batchingTexture",G._matricesTexture,Kt),xe.setOptional(k,G,"batchingIdTexture"),xe.setValue(k,"batchingIdTexture",G._indirectTexture,Kt),xe.setOptional(k,G,"batchingColorTexture"),G._colorsTexture!==null&&xe.setValue(k,"batchingColorTexture",G._colorsTexture,Kt));let Ii=X.morphAttributes;if((Ii.position!==void 0||Ii.normal!==void 0||Ii.color!==void 0)&&F.update(G,X,Nn),(Us||It.receiveShadow!==G.receiveShadow)&&(It.receiveShadow=G.receiveShadow,xe.setValue(k,"receiveShadow",G.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&O.environment!==null&&(wn.envMapIntensity.value=O.environmentIntensity),wn.dfgLUT!==void 0&&(wn.dfgLUT.value=jT()),Us){if(xe.setValue(k,"toneMappingExposure",E.toneMappingExposure),It.needsLights&&Hx(wn,hr),yt&&H.fog===!0&&dt.refreshFogUniforms(wn,yt),dt.refreshMaterialUniforms(wn,H,vt,Ft,T.state.transmissionRenderTarget[C.id]),It.needsLights&&It.numLightProbeGrids>0){let Je=v,Sn=0;for(let $i of T.state.lightProbeGridArray)$i.texture!==null&&(Je.textures[Sn]=$i.texture,Je.min[Sn]=$i.boundingBox.min,Je.max[Sn]=$i.boundingBox.max,Je.resolution[Sn]=$i.resolution,Je.intensity[Sn]=$i.intensity,Sn++);for(let $i in Je)Je[$i].length=Sn;wn.probesSH.value=Je.textures,wn.probesMin.value=Je.min,wn.probesMax.value=Je.max,wn.probesResolution.value=Je.resolution,wn.probesIntensity.value=Je.intensity}To.upload(k,T0(It),wn,Kt)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(To.upload(k,T0(It),wn,Kt),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&xe.setValue(k,"center",G.center),xe.setValue(k,"modelViewMatrix",G.modelViewMatrix),xe.setValue(k,"normalMatrix",G.normalMatrix),xe.setValue(k,"modelMatrix",G.matrixWorld),H.uniformsGroups!==void 0){let Je=H.uniformsGroups;for(let Sn=0,$i=Je.length;Sn<$i;Sn++){let A0=Je[Sn];bt.update(A0,Nn),bt.bind(A0,Nn)}}return Nn}function Hx(C,O){C.ambientLightColor.needsUpdate=O,C.sunLights.needsUpdate=O,C.sunLightShadows.needsUpdate=O,C.directionalLights.needsUpdate=O,C.directionalLightShadows.needsUpdate=O,C.pointLights.needsUpdate=O,C.pointLightShadows.needsUpdate=O,C.spotLights.needsUpdate=O,C.spotLightShadows.needsUpdate=O,C.rectAreaLights.needsUpdate=O,C.hemisphereLights.needsUpdate=O}function Gx(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return Z},this.setRenderTargetTextures=function(C,O,X){let H=Gt.get(C);H.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Gt.get(C.texture).__webglTexture=O,Gt.get(C.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:X,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,O){let X=Gt.get(C);X.__webglFramebuffer=O,X.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(C,O=0,X=0){Z=C,B=O,z=X;let H=null,G=!1,yt=!1;if(C){let _t=Gt.get(C);if(_t.__useDefaultFramebuffer!==void 0){ft.bindFramebuffer(k.FRAMEBUFFER,_t.__webglFramebuffer),ot.copy(C.viewport),Mt.copy(C.scissor),Vt=C.scissorTest,ft.viewport(ot),ft.scissor(Mt),ft.setScissorTest(Vt),W=-1;return}else if(_t.__webglFramebuffer===void 0)Kt.setupRenderTarget(C);else if(_t.__hasExternalTextures)Kt.rebindTextures(C,Gt.get(C.texture).__webglTexture,Gt.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let Jt=C.depthTexture;if(_t.__boundDepthTexture!==Jt){if(Jt!==null&&Gt.has(Jt)&&(C.width!==Jt.image.width||C.height!==Jt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Kt.setupDepthRenderbuffer(C)}}let wt=C.texture;(wt.isData3DTexture||wt.isDataArrayTexture||wt.isCompressedArrayTexture)&&(yt=!0);let kt=Gt.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(kt[O])?H=kt[O][X]:H=kt[O],G=!0):C.samples>0&&Kt.useMultisampledRTT(C)===!1?H=Gt.get(C).__webglMultisampledFramebuffer:Array.isArray(kt)?H=kt[X]:H=kt,ot.copy(C.viewport),Mt.copy(C.scissor),Vt=C.scissorTest}else ot.copy(Bt).multiplyScalar(vt).round(),Mt.copy(ne).multiplyScalar(vt).round(),Vt=ge;if(X!==0&&(H=D),ft.bindFramebuffer(k.FRAMEBUFFER,H)&&ft.drawBuffers(C,H),ft.viewport(ot),ft.scissor(Mt),ft.setScissorTest(Vt),G){let _t=Gt.get(C.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+O,_t.__webglTexture,X)}else if(yt){let _t=O;for(let wt=0;wt<C.textures.length;wt++){let kt=Gt.get(C.textures[wt]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+wt,kt.__webglTexture,X,_t)}}else if(C!==null&&X!==0){let _t=Gt.get(C.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,_t.__webglTexture,X)}W=-1};function w0(C){let O=Gt.get(C);return(O.__readFormat!==C.format||O.__readType!==C.type)&&(O.__readFormat=C.format,O.__readType=C.type,O.__formatReadable=ze.textureFormatReadable(C.format),O.__typeReadable=ze.textureTypeReadable(C.type)),O}this.readRenderTargetPixels=function(C,O,X,H,G,yt,Pt,_t=0){if(!(C&&C.isWebGLRenderTarget)){Xt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let wt=Gt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Pt!==void 0&&(wt=wt[Pt]),Array.isArray(wt)&&(wt=wt[0]),wt){let kt=ft.getBoundFramebuffer(k.READ_FRAMEBUFFER);ft.bindFramebuffer(k.READ_FRAMEBUFFER,wt);try{let Jt=C.textures[_t],pe=Jt.format,Dt=Jt.type;C.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+_t);let he=w0(Jt);if(he.__formatReadable===!1){Xt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(he.__typeReadable===!1){Xt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=C.width-H&&X>=0&&X<=C.height-G&&k.readPixels(O,X,H,G,at.convert(pe),at.convert(Dt),yt)}finally{ft.bindFramebuffer(k.READ_FRAMEBUFFER,kt)}}},this.readRenderTargetPixelsAsync=async function(C,O,X,H,G,yt,Pt,_t=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let wt=Gt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Pt!==void 0&&(wt=wt[Pt]),Array.isArray(wt)&&(wt=wt[0]),wt)if(O>=0&&O<=C.width-H&&X>=0&&X<=C.height-G){let kt=ft.getBoundFramebuffer(k.READ_FRAMEBUFFER);ft.bindFramebuffer(k.READ_FRAMEBUFFER,wt);let Jt=C.textures[_t],pe=Jt.format,Dt=Jt.type;C.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+_t);let he=w0(Jt);if(he.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(he.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let hn=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,hn),k.bufferData(k.PIXEL_PACK_BUFFER,yt.byteLength,k.STREAM_READ),k.readPixels(O,X,H,G,at.convert(pe),at.convert(Dt),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),ft.bindFramebuffer(k.READ_FRAMEBUFFER,kt);let Xe=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await Yg(k,Xe,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,hn),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,yt),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(hn),k.deleteSync(Xe),yt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,O=null,X=0){let H=Math.pow(2,-X),G=Math.floor(C.image.width*H),yt=Math.floor(C.image.height*H),Pt=O!==null?O.x:0,_t=O!==null?O.y:0;Kt.setTexture2D(C,0),ft.activeTexture(k.TEXTURE0),k.copyTexSubImage2D(k.TEXTURE_2D,X,0,0,Pt,_t,G,yt),ft.unbindTexture()},this.copyTextureToTexture=function(C,O,X=null,H=null,G=0,yt=0){let Pt,_t,wt,kt,Jt,pe,Dt,he,hn,Xe=C.isCompressedTexture?C.mipmaps[yt]:C.image;if(X!==null)Pt=X.max.x-X.min.x,_t=X.max.y-X.min.y,wt=X.isBox3?X.max.z-X.min.z:1,kt=X.min.x,Jt=X.min.y,pe=X.isBox3?X.min.z:0;else{let xe=Math.pow(2,-G);Pt=Math.floor(C.width*xe),_t=Math.floor(C.height*xe),C.isDataArrayTexture?wt=Xe.depth:C.isData3DTexture?wt=Math.floor(Xe.depth*xe):wt=1,kt=0,Jt=0,pe=0}H!==null?(Dt=H.x,he=H.y,hn=H.z):(Dt=0,he=0,hn=0);let Ve=at.convert(O.format),Dn=at.convert(O.type),It;O.isData3DTexture?(Kt.setTexture3D(O,0),It=k.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Kt.setTexture2DArray(O,0),It=k.TEXTURE_2D_ARRAY):(Kt.setTexture2D(O,0),It=k.TEXTURE_2D),ft.activeTexture(k.TEXTURE0),ft.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,O.flipY),ft.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),ft.pixelStorei(k.UNPACK_ALIGNMENT,O.unpackAlignment);let Gn=ft.getParameter(k.UNPACK_ROW_LENGTH),be=ft.getParameter(k.UNPACK_IMAGE_HEIGHT),lr=ft.getParameter(k.UNPACK_SKIP_PIXELS),Nn=ft.getParameter(k.UNPACK_SKIP_ROWS),Jc=ft.getParameter(k.UNPACK_SKIP_IMAGES);ft.pixelStorei(k.UNPACK_ROW_LENGTH,Xe.width),ft.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Xe.height),ft.pixelStorei(k.UNPACK_SKIP_PIXELS,kt),ft.pixelStorei(k.UNPACK_SKIP_ROWS,Jt),ft.pixelStorei(k.UNPACK_SKIP_IMAGES,pe);let Us=C.isDataArrayTexture||C.isData3DTexture,hr=O.isDataArrayTexture||O.isData3DTexture;if(C.isDepthTexture){let xe=Gt.get(C),wn=Gt.get(O),Ii=Gt.get(xe.__renderTarget),Je=Gt.get(wn.__renderTarget);ft.bindFramebuffer(k.READ_FRAMEBUFFER,Ii.__webglFramebuffer),ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,Je.__webglFramebuffer);for(let Sn=0;Sn<wt;Sn++)Us&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Gt.get(C).__webglTexture,G,pe+Sn),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Gt.get(O).__webglTexture,yt,hn+Sn)),k.blitFramebuffer(kt,Jt,kt+Pt,Jt+_t,Dt,he,Dt+Pt,he+_t,k.DEPTH_BUFFER_BIT,k.NEAREST);ft.bindFramebuffer(k.READ_FRAMEBUFFER,null),ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(G!==0||C.isRenderTargetTexture||Gt.has(C)){let xe=Gt.get(C),wn=Gt.get(O);ft.bindFramebuffer(k.READ_FRAMEBUFFER,U),ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,N);for(let Ii=0;Ii<wt;Ii++)Us?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,xe.__webglTexture,G,pe+Ii):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,xe.__webglTexture,G),hr?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,wn.__webglTexture,yt,hn+Ii):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,wn.__webglTexture,yt),G!==0?k.blitFramebuffer(kt,Jt,kt+Pt,Jt+_t,Dt,he,Dt+Pt,he+_t,k.COLOR_BUFFER_BIT,k.NEAREST):hr?k.copyTexSubImage3D(It,yt,Dt,he,hn+Ii,kt,Jt,Pt,_t):k.copyTexSubImage2D(It,yt,Dt,he,kt,Jt,Pt,_t);ft.bindFramebuffer(k.READ_FRAMEBUFFER,null),ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else hr?C.isDataTexture||C.isData3DTexture?k.texSubImage3D(It,yt,Dt,he,hn,Pt,_t,wt,Ve,Dn,Xe.data):O.isCompressedArrayTexture?k.compressedTexSubImage3D(It,yt,Dt,he,hn,Xe.width,Xe.height,wt,Ve,Xe.data):k.texSubImage3D(It,yt,Dt,he,hn,Pt,_t,wt,Ve,Dn,Xe):C.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,yt,Dt,he,Pt,_t,Ve,Dn,Xe.data):C.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,yt,Dt,he,Xe.width,Xe.height,Ve,Xe.data):k.texSubImage2D(k.TEXTURE_2D,yt,Dt,he,Pt,_t,Ve,Dn,Xe);ft.pixelStorei(k.UNPACK_ROW_LENGTH,Gn),ft.pixelStorei(k.UNPACK_IMAGE_HEIGHT,be),ft.pixelStorei(k.UNPACK_SKIP_PIXELS,lr),ft.pixelStorei(k.UNPACK_SKIP_ROWS,Nn),ft.pixelStorei(k.UNPACK_SKIP_IMAGES,Jc),yt===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&k.generateMipmap(It),ft.unbindTexture()},this.initRenderTarget=function(C){Gt.get(C).__webglFramebuffer===void 0&&Kt.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?Kt.setTextureCube(C,0):C.isData3DTexture?Kt.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?Kt.setTexture2DArray(C,0):Kt.setTexture2D(C,0),ft.unbindTexture()},this.resetState=function(){B=0,z=0,Z=null,ft.reset(),St.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return vi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=me._getDrawingBufferColorSpace(t),e.unpackColorSpace=me._getUnpackColorSpace()}};var Fe=[{id:"green-halt",name:"Green Halt",via:"Long straights. Learn to stop",par:17.5},{id:"long-barrow",name:"Long Barrow",via:"Sideways through the arches",par:23.4},{id:"weir-street",name:"Weir Street",via:"Four cliffs. Burn late",par:28.8},{id:"switchbacks",name:"Switchbacks",via:"U-turns, or windows in the wall",par:31.1},{id:"pier-nineteen",name:"Pier Nineteen",via:"Left, right, or down the middle",par:24},{id:"the-chimney",name:"The Chimney",via:"Up by the ledges, then down",par:21.8},{id:"rootworks",name:"Rootworks",via:"Cave to cave, up and down",par:22.5},{id:"hydro",name:"Hydro",via:"Flat out at one round hole",par:24.5},{id:"rush-hour",name:"Rush Hour",via:"Wait for the trains, then go",par:31.5},{id:"end-of-the-line",name:"End of the Line",via:"All of it, at night",par:40.5}],hp=i=>[i.par*1.18,i.par*1.55,i.par*2.3],hu=(i,t)=>{let e=hp(i);return t<=e[0]?3:t<=e[1]?2:t<=e[2]?1:0},Cs={top:"#5f9fd8",mid:"#93c4e8",low:"#c3dcea",haze:"#9fb0a4",fog:430,sun:[.75,.95,.35],light:"#fff1d8",power:2.7,amb:"#b9cfe0",ground:"#5c6b45",ambP:1.25,grass:"#1f5a14",grass2:"#4a7a20",rock:"#7a7164",drip:"#c9c5bb",dirt:"#6a4424",stone:"#8d8b86",bed:"#2c2725",water:"#123a48",water2:"#2f6f78",grid:.22,snow:62,green:1},up={day:Cs,noon:{...Cs,top:"#4b8fd0",mid:"#86bde6",low:"#c9dfe6",haze:"#a9b8b0",sun:[-.7,1.1,.25],fog:480,grass:"#28611a",rock:"#746a5c"},fog:{...Cs,top:"#8ea2a6",mid:"#a9b8b6",low:"#b9c4bd",haze:"#a3b0a8",fog:190,sun:[.8,.9,-.3],light:"#f3ead6",power:1.9,ambP:1.6,grass:"#33561f",grass2:"#5e7030",rock:"#6f6a5f",water:"#2a3b36",water2:"#5b6f62",snow:90},alpine:{...Cs,top:"#2f74c4",mid:"#7ab4e4",low:"#cfe3ee",haze:"#b4c4d0",fog:620,sun:[.85,.8,.5],rock:"#77716c",drip:"#f0f3f5",snow:112,grass:"#2a5f1c",power:3},cave:{...Cs,top:"#7fa6b4",mid:"#a5c0be",low:"#cfe0c4",haze:"#aebd96",fog:190,sun:[.55,1,.45],ambP:2.4,amb:"#d3dac0",ground:"#6b5a40",rock:"#5f5548",drip:"#8f8673",dirt:"#3f2a18",grass:"#3a7422",snow:200,moss:1},gold:{...Cs,top:"#5b86b4",mid:"#d9b98c",low:"#f3cf94",haze:"#cfa877",fog:400,sun:[.85,.62,.4],light:"#ffcf8c",power:3,amb:"#b8b4c8",ground:"#7a5b3a",ambP:1.15,grass:"#6b6a22",grass2:"#9a7f30",rock:"#96735a",drip:"#e3c9a4",dirt:"#7e4a22",snow:40,green:.75},overcast:{...Cs,top:"#7d909c",mid:"#a2b1b7",low:"#bcc6c6",haze:"#96a5a6",fog:380,sun:[-.6,1.2,.45],light:"#eef0ea",power:1.9,ambP:1.7,grass:"#24502a",grass2:"#46683a",rock:"#6b6c6a",water:"#16353c",water2:"#3c6a70"},dusk:{...Cs,top:"#39406f",mid:"#b9728a",low:"#f2a06c",haze:"#b5808a",fog:560,sun:[-.8,.62,-.1],light:"#ffa868",power:3.4,amb:"#a5a3d4",ground:"#6d5866",ambP:2.1,grass:"#41652f",grass2:"#80703a",rock:"#84707a",drip:"#c39a92",stone:"#8c8288",water:"#2a2c4c",water2:"#a4657a",snow:58},night:{...Cs,top:"#0a1020",mid:"#26304c",low:"#7a3b3a",haze:"#2f3347",fog:360,sun:[.7,.8,-.45],light:"#b6caf2",power:2.3,amb:"#7386b8",ground:"#33364a",ambP:1.5,grass:"#22402c",grass2:"#345036",rock:"#565a68",drip:"#8e97a8",stone:"#787d8c",dirt:"#4a3a34",water:"#0b1626",water2:"#2a4460",grid:.3,snow:70,stars:1}};var QT=i=>(i=(i%1+1)%1,i<.5?i*2:2-i*2),tE=i=>i*i*(3-2*i),fp=i=>{let t=Math.cos(i),e=Math.sin(i);return[[t,0,-e],[0,1,0],[e,0,t]]};function wr(i,t){if(i.type==="slide"){let e=tE(Math.min(1,Math.max(0,(QT(t/i.period+(i.phase||0))-.5)*(i.snap||1)+.5)));return[{c:i.a.map((n,s)=>n+(i.b[s]-n)*e),q:fp(i.yaw||0),h:i.size.map(n=>n/2),m:i.mat}]}if(i.type==="spin"){let e=fp(i.yaw||0),n=[];for(let s=0;s<i.arms;s++){let r=t*i.speed+(i.phase||0)+s*Math.PI*2/i.arms,o=Math.cos(r),a=Math.sin(r),c=i.flat?[o,0,a]:[e[0][0]*o,a,e[0][2]*o],l=i.flat?[0,1,0]:e[2],h=[l[1]*c[2]-l[2]*c[1],l[2]*c[0]-l[0]*c[2],l[0]*c[1]-l[1]*c[0]],u=(i.r0||0)+i.size[0]/2;n.push({c:i.c.map((f,d)=>f+c[d]*u),q:[c,h,l],h:i.size.map(f=>f/2),m:i.mat})}return n}if(i.type==="train"){let e=i.b[0]-i.a[0],n=i.b[1]-i.a[1],s=i.b[2]-i.a[2],r=Math.hypot(e,n,s),o=[e/r,n/r,s/r],a=Math.atan2(o[0],o[2]),c=[],l=r+i.cars*i.len+(i.wait||0),h=(t*i.speed+(i.phase||0)*l)%l;for(let u=0;u<i.cars;u++){let f=h-u*i.len-i.len/2;f<0||f>r||c.push({c:[i.a[0]+o[0]*f,i.a[1]+o[1]*f+i.h/2,i.a[2]+o[2]*f],q:fp(a),h:[i.w/2,i.h/2,i.len/2-.35],m:u?9:10})}return c}return[]}var $s=(i,t,e)=>{let n=Math.imul(i,374761393)^Math.imul(t,668265263)^Math.imul(e,1274126177);return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967295},dp=i=>i*i*i*(i*(i*6-15)+10),Ar=(i,t,e)=>i+(t-i)*e;function eE(i,t,e){let n=Math.floor(i),s=Math.floor(t),r=Math.floor(e),o=dp(i-n),a=dp(t-s),c=dp(e-r);return Ar(Ar(Ar($s(n,s,r),$s(n+1,s,r),o),Ar($s(n,s+1,r),$s(n+1,s+1,r),o),a),Ar(Ar($s(n,s,r+1),$s(n+1,s,r+1),o),Ar($s(n,s+1,r+1),$s(n+1,s+1,r+1),o),a),c)*2-1}function Uy(i,t,e,n=4){let s=.5,r=0;for(let o=0;o<n;o++)r+=s*eE(i,t,e),i=i*2.03+17.1,t=t*2.03+5.3,e=e*2.03-9.7,s*=.5;return r}var si=i=>new Wt(i),uu=class{constructor(t){this.canvas=t;let e=this.r=new ou({canvas:t,antialias:!1,powerPreference:"high-performance",stencil:!1});e.shadowMap.enabled=!0,e.shadowMap.type=vr,e.shadowMap.autoUpdate=!1,e.toneMapping=Ei,this.scene=new va,this.cam=new On(70,1,.2,3200),this.u={uTime:{value:0},uMoss:{value:0},uFog:{value:400},uHaze:{value:si("#fff")},uTop:{value:si("#fff")},uMid:{value:si("#fff")},uLow:{value:si("#fff")},uSun:{value:new R},uGrass:{value:si("#fff")},uGrass2:{value:si("#fff")},uRock:{value:si("#fff")},uDrip:{value:si("#fff")},uDirt:{value:si("#fff")},uStone:{value:si("#fff")},uBed:{value:si("#fff")},uWater:{value:si("#fff")},uWater2:{value:si("#fff")},uGrid:{value:.2},uSnow:{value:60},uGreen:{value:1},uStars:{value:0},uLightC:{value:si("#fff")}},this.sun=new $a("#fff",3),this.sun.castShadow=!0,this.scene.add(this.sun,this.sun.target),this.hemi=new Ga("#fff","#555",1),this.scene.add(this.hemi),this.flame=new qa("#ff8a30",0,26,1.6),this.scene.add(this.flame),this.mat=this.levelMaterial(),this.level=null,this.movers=[],this.scene.add(this.sky=this.makeSky()),this.lines=372,this.theme="day",addEventListener("resize",()=>this.resize()),this.resize()}resize(){let t=innerWidth,e=innerHeight,n=Math.min(1,this.lines/Math.min(t,e)*(e>t?1.12:1));this.r.setPixelRatio(1),this.r.setSize(Math.round(t*n),Math.round(e*n),!1),this.cam.aspect=t/e,this.baseFov=t>e?68:Math.min(84,66+(e/t-1)*17),this.cam.fov=this.baseFov,this.cam.updateProjectionMatrix()}hazeGLSL(){return`uniform vec3 uHaze,uTop,uMid,uLow,uSun,uLightC; uniform float uFog,uTime,uStars;
    vec3 skyCol(vec3 d){ float h=d.y; vec3 c=mix(uLow,uMid,smoothstep(0.0,0.22,h)); c=mix(c,uTop,smoothstep(0.15,0.75,h)); c=mix(uHaze,c,smoothstep(-0.05,0.09,h)); float s=max(0.,dot(d,uSun)); c+=uLightC*(pow(s,9.)*.13+pow(s,90.)*.2); return c; }
    vec3 haze(vec3 c, vec3 wp){ vec3 v=wp-cameraPosition; float d=length(v); float f=1.-exp(-pow(d/uFog,1.35)); vec3 k=mix(uHaze,skyCol(normalize(vec3(v.x,abs(v.y)*.4,v.z))),.45); return mix(c,k,f); }`}levelMaterial(){let t=new ni({side:kn});return t.onBeforeCompile=e=>{Object.assign(e.uniforms,this.u),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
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
      #include <opaque_fragment>`)},t}makeSky(){let t=new Ti({side:Mn,depthWrite:!1,uniforms:this.u,vertexShader:"varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:`varying vec3 vD; ${this.hazeGLSL()}
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float s=dot(d,uSun); c=mix(c,mix(uLightC,vec3(1.),.6),smoothstep(.9988,.9991,s));
      if(d.y>.02){ vec2 p=d.xz/(d.y+.12)*1.6+uTime*.004; float n=n2(p)*.55+n2(p*2.1)*.3+n2(p*4.3)*.15; c=mix(c,mix(uLow,vec3(1.),.25),smoothstep(.56,.66,n)*smoothstep(.02,.25,d.y)*.42*(1.-uStars*.7)); }
      if(uStars>.5){ vec2 q=floor(vec2(atan(d.x,d.z)*90.,d.y*110.)); c+=step(.988,h2(q))*smoothstep(.08,.4,d.y)*vec3(.7,.75,.85); }
      gl_FragColor=vec4(c,1.); #include <colorspace_fragment>
      }`.replace("gl_FragColor=vec4(c,1.); #include",`gl_FragColor=vec4(c,1.);
#include`)}),e=new Ye(new Hs(10,32,24),t);return e.frustumCulled=!1,e.renderOrder=10,e}setTheme(t){let e=up[t]||up.day,n=this.u;this.theme=t,n.uFog.value=e.fog,n.uGrid.value=e.grid,n.uSnow.value=e.snow,n.uGreen.value=e.green,n.uMoss.value=e.moss||0,n.uStars.value=e.stars||0;for(let[s,r]of[["uHaze","haze"],["uTop","top"],["uMid","mid"],["uLow","low"],["uGrass","grass"],["uGrass2","grass2"],["uRock","rock"],["uDrip","drip"],["uDirt","dirt"],["uStone","stone"],["uBed","bed"],["uWater","water"],["uWater2","water2"],["uLightC","light"]])n[s].value.set(e[r]);n.uSun.value.set(...e.sun).normalize(),this.sun.color.set(e.light),this.sun.intensity=e.power,this.hemi.color.set(e.amb),this.hemi.groundColor.set(e.ground),this.hemi.intensity=e.ambP}setLevel(t,e){if(this.level){this.scene.remove(this.level,this.ring),this.level.geometry.dispose(),this.ring.geometry.dispose();for(let g of this.movers)this.scene.remove(g.g)}this.setTheme(t.theme);let n=this.level=new Ye(e,this.mat);n.castShadow=n.receiveShadow=!0,n.frustumCulled=!1,this.scene.add(n),this.scene.add(this.ring=this.makeRing(t));let[s,r]=t.box.map(g=>new R(...g)),o=s.clone().add(r).multiplyScalar(.5),a=this.u.uSun.value,c=this.sun.shadow.camera;this.sun.target.position.copy(o),this.sun.position.copy(o).addScaledVector(a,900),this.sun.target.updateMatrixWorld(),this.sun.updateMatrixWorld();let l=new Ht().lookAt(this.sun.position,o,new R(0,1,0)).setPosition(this.sun.position).invert(),h=new Ue,u=e.attributes.position,f=new R;for(let g=0;g<u.count;g+=3)h.expandByPoint(f.fromBufferAttribute(u,g).applyMatrix4(l));Object.assign(c,{left:h.min.x-4,right:h.max.x+4,bottom:h.min.y-4,top:h.max.y+4,near:Math.max(1,-h.max.z-10),far:-h.min.z+10}),c.updateProjectionMatrix();let d=c.right-c.left,p=c.top-c.bottom,x=Math.min(4096,this.r.capabilities.maxTextureSize),m=Math.max(d,p)/x;this.sun.shadow.map?.dispose(),this.sun.shadow.map=null,this.sun.shadow.mapSize.set(Math.max(512,Math.round(d/m)),Math.max(512,Math.round(p/m))),this.sun.shadow.bias=-.0012,this.sun.shadow.normalBias=.35,this.r.shadowMap.needsUpdate=!0,this.movers=(t.movers||[]).map(g=>{let y=g.type==="train"?g.cars:g.arms||1,S=new we,v=[];for(let M=0;M<y;M++){let T=g.type==="train"?this.car(g,M===0,M===y-1):new Ye(this.boxGeo(g.size,g.mat??7),this.mat);T.matrixAutoUpdate=!1,S.add(T),v.push(T)}return this.scene.add(S),{m:g,g:S,parts:v}}),this.updateMovers(0)}boxGeo(t,e,n=0){let s=new Mi(...t),r=s.attributes.position.count,o=new Uint8Array(r*4);for(let a=0;a<r;a++)o[a*4]=e,o[a*4+1]=n,o[a*4+3]=255;return s.setAttribute("aMat",new je(o,4)),s}car(t,e,n){let s=new we,r=(l,h,u)=>{let f=new Ye(this.boxGeo(l,u),this.mat);f.position.set(...h),s.add(f)},o=t.len-.7,a=t.w,c=t.h;r([a,c*.68,o],[0,c*.1,0],e?10:9),r([a*.86,c*.12,o-.6],[0,c*.5-.1,0],3),r([a*.8,c*.2,o-1.4],[0,-c*.38,0],3);for(let l of[-1,1]){r([.08,c*.05,o],[l*(a/2+.03),-c*.05,0],6);for(let h=0;h<5;h++)r([.1,c*.2,o*.12],[l*(a/2+.03),c*.2,(h-2)*o*.18],e?3:11)}if(e){r([a*.8,c*.22,.12],[0,c*.24,o/2+.05],3);for(let l of[-1,1])r([.6,.6,.16],[l*a*.32,-c*.1,o/2+.06],11)}if(n)for(let l of[-1,1])r([.4,.4,.1],[l*a*.32,-c*.1,-o/2-.04],7);return s}updateMovers(t){let e=new R,n=new R,s=new R;for(let r of this.movers){let o=wr(r.m,t);r.parts.forEach(a=>{a.visible=!1}),o.forEach((a,c)=>{let l=c;r.m.type==="train"&&(l=o.length-c>r.parts.length||o[0].m===10?c:r.parts.length-o.length+c);let h=r.parts[l];h&&(h.visible=!0,h.matrix.makeBasis(e.set(...a.q[0]),n.set(...a.q[1]),s.set(...a.q[2])).setPosition(...a.c),h.matrixWorldNeedsUpdate=!0)})}}makeRing(t){let[e,n]=t.box,s=(e[0]+n[0])/2,r=(e[2]+n[2])/2,o=(n[0]-e[0])/2,a=(n[2]-e[2])/2,c=[],l=[],h=[],u=[],f=128,d=[[-14,-.25],[40,.3],[190,.75],[330,1.15],[430,.1]],p=t.path.reduce((y,S)=>y+S[1],0)/t.path.length,x=Math.min(...t.path.map(y=>y[1]));for(let[y,S]of d)for(let v=0;v<f;v++){let M=v/f*6.28319,T=Math.cos(M),_=Math.sin(M),b=Math.pow(Math.pow(Math.abs(T),6)+Math.pow(Math.abs(_),6),-1/6),w=Uy(T*6+y*.01,2.2,_*6+a*.01,4),E=S<=0?S<0?e[1]:x-20:nE(x,p,.5)+S*(72+w*150);c.push(s+T*b*(o+y),E,r+_*b*(a+y)),l.push(0,0,0),h.push(0,0,0,235)}for(let y=0;y<d.length-1;y++)for(let S=0;S<f;S++){let v=y*f+S,M=y*f+(S+1)%f;u.push(v,v+f,M,M,v+f,M+f)}let m=new sn;m.setAttribute("position",new se(c,3)),m.setIndex(u),m.computeVertexNormals(),m.setAttribute("aMat",new Sa(h,4));let g=new Ye(m,this.mat);return g.frustumCulled=!1,g}render(t){this.u.uTime.value=t,this.r.render(this.scene,this.cam)}},nE=(i,t,e)=>i+(t-i)*e;var rt=(i=1,t=-i)=>t+Math.random()*(i-t),iE=new Ht,Fy=new hi,sE=new R,rE=new R,oE=new Si,Oy=new hi,aE=new R(0,0,1),lc=class{constructor(t,e,n,s){this.n=e,this.cam=s,this.m=new yr(s?new bi(1.2,1.2):new Mi(1,1,1),n,e),this.m.frustumCulled=!1,this.m.instanceMatrix.setUsage(Qh),this.m.setColorAt(0,new Wt),this.p=[],t.add(this.m),this.c=new Wt}add(t){this.p.length>=this.n&&this.p.shift(),this.p.push({t:0,vx:0,vy:0,vz:0,drag:0,g:0,r:[rt(3),rt(3),rt(3)],w:[rt(4),rt(4),rt(4)],s1:0,k:1,...t})}update(t){let e=this.p,n=hc.eye,s=0;this.cam&&Oy.copy(this.cam.quaternion);for(let r of e){if(r.t+=t,r.t>=r.life||(e[s++]=r,r.t<0))continue;let o=Math.exp(-r.drag*t);r.vx*=o,r.vy=r.vy*o-r.g*t,r.vz*=o,r.x+=r.vx*t,r.y+=r.vy*t,r.z+=r.vz*t,r.floor!==void 0&&r.y<r.floor&&(r.y=r.floor,r.vy*=-.35,r.vx*=.7,r.vz*=.7);for(let a=0;a<3;a++)r.r[a]+=r.w[a]*t}e.length=s;for(let r=0;r<s;r++){let o=e[r],a=Math.max(0,o.t/o.life),c=o.t<0?0:o.s0+(o.s1-o.s0)*Math.pow(a,o.k);o.pop&&(c*=Math.min(1,o.t/o.pop)),o.fade&&a>o.fade&&(c*=1-(a-o.fade)/(1-o.fade));let l=Math.hypot(o.x-n.x,o.y-n.y,o.z-n.z)-c*.5;l<4.5&&(c*=Math.max(0,(l-1.6)/2.9)),this.m.setMatrixAt(r,iE.compose(rE.set(o.x,o.y,o.z),this.cam?Fy.setFromAxisAngle(aE,o.r[2]*.12).premultiply(Oy):Fy.setFromEuler(oE.set(...o.r)),sE.setScalar(Math.max(.001,c))));let h=o.cols,u=a*(h.length-1),f=Math.min(h.length-1,Math.floor(u*1.35+.2));this.m.setColorAt(r,h[f])}this.m.count=s,this.m.instanceMatrix.needsUpdate=!0,this.m.instanceColor&&(this.m.instanceColor.needsUpdate=!0)}},Zs=i=>i.map(t=>new Wt(t)),fu={fire:Zs(["#ffe62e","#ffd42a","#ffb01c","#ff8412","#ff5a12","#ee2e16"]),blue:Zs(["#ffffff","#a8f0ff","#4cc4ff","#2f7dff","#2a3fd0"]),gold:Zs(["#ffffff","#fff6b0","#ffe066","#ffc21f","#b8791a"]),green:Zs(["#f4ff9c","#c8f03c","#8bd81f","#4fae1f","#2c7a2a"]),fizz:Zs(["#ffffff","#ffffff","#fff3da","#f6d9ff","#d99be8"])},Cr=Zs(["#f4f4f0","#dcdcd8","#b9bab6"]),cE=Zs(["#8f8c86","#77746e","#5b5853"]),pp=Zs(["#fff7a0","#ffe23c","#ffb21a"]),hc=class i{static eye=new R;constructor(t,e){this.cam=e,this.fire=new lc(t,640,new yn({fog:!1}),e),this.smoke=new lc(t,420,new ni({transparent:!0,opacity:.78,emissive:"#5a5a58"})),this.solid=new lc(t,160,new ni({emissive:"#2a2826"})),this.stream=[],this.trails=[0,1].map(()=>{let n=new sn;n.setAttribute("position",new je(new Float32Array(78),3).setUsage(Qh));let s=new wa(n,new fo({color:"#e8eeee",transparent:!0,opacity:.55}));return s.frustumCulled=!1,s.visible=!1,n.setDrawRange(0,5),t.add(s),s}),this.acc=0}clear(){this.fire.p.length=this.smoke.p.length=this.solid.p.length=this.stream.length=0;for(let t of this.trails)t.on=!1}exhaust(t,e,n,s,r,o){this.acc+=o*150;let a=Math.floor(this.acc);this.acc-=a;let c=fu[r]||fu.fire;for(let l=0;l<a;l++){let h=(l+Math.random())/a;this.fire.add({x:t.x+(e.x-t.x)*h,y:t.y+(e.y-t.y)*h,z:t.z+(e.z-t.z)*h,vx:s.x*.74-n.x*10+rt(1.6),vy:s.y*.74-n.y*10+rt(1.6),vz:s.z*.74-n.z*10+rt(1.6),s0:.52*rt(1.15,.8),s1:.12,k:1.6,life:rt(.33,.2),cols:c,drag:1.5})}if(r==="fizz")for(let l=0;l<a/5;l++)this.fire.add({x:e.x,y:e.y,z:e.z,vx:s.x*.8-n.x*13+rt(5),vy:s.y*.8-n.y*13+rt(5),vz:s.z*.8-n.z*13+rt(5),s0:rt(.26,.12),s1:.1,life:rt(.9,.5),cols:c,drag:.8,g:16})}burn(t,e){Math.random()<e*26&&this.fire.add({x:t.x+rt(1.3),y:t.y+rt(1,.3),z:t.z+rt(1.6),vy:rt(6,3),vx:rt(1),vz:rt(1),s0:rt(1.5,.7),s1:.1,life:rt(.7,.35),cols:fu.fire}),Math.random()<e*9&&this.smoke.add({x:t.x+rt(1),y:t.y+2.4,z:t.z+rt(1),vx:rt(1,.2),vy:rt(8,5),vz:rt(1),s0:.7,s1:rt(2.6,1.6),k:.6,life:rt(2.6,1.6),fade:.5,cols:Cr,drag:.4})}scorch(t,e){for(let n=0;n<2;n++)this.fire.add({...Rr(t),vx:rt(9),vy:rt(9,1),vz:rt(9),s0:.22,s1:.05,life:rt(.4,.2),cols:pp,g:18});Math.random()<.4&&this.smoke.add({...Rr(t),vx:rt(3),vy:rt(4,1),vz:rt(3),s0:.3,s1:1.3,life:.7,fade:.5,cols:Cr,drag:2})}puff(t,e=14,n=6,s=1.4,r=2){for(let o=0;o<e;o++)this.smoke.add({x:t.x+rt(.6),y:t.y+rt(.4),z:t.z+rt(.6),vx:rt(n),vy:rt(r+1,0),vz:rt(n),s0:s*.4,s1:s*rt(1.3,.7),k:.4,life:rt(1.4,.7),fade:.55,cols:Cr,drag:2.6})}launch(t){for(let e=0;e<26;e++){let n=rt(Math.PI),s=rt(17,7);this.smoke.add({x:t.x+Math.cos(n),y:t.y+rt(.2),z:t.z+Math.sin(n),vx:Math.cos(n)*s,vy:rt(1.6,.2),vz:Math.sin(n)*s,s0:.4,s1:rt(1.3,.7),k:.4,life:rt(1.1,.5),fade:.5,cols:Cr,drag:2.6})}for(let e=0;e<26;e++){let n=rt(Math.PI),s=rt(24,9);this.fire.add({...Rr(t),vx:Math.cos(n)*s,vy:rt(7,1),vz:Math.sin(n)*s,s0:rt(.3,.14),s1:.05,life:rt(.6,.25),cols:pp,g:16,drag:1.4})}}bump(t,e){for(let n=0;n<9;n++)this.fire.add({...Rr(t),vx:e.x*7+rt(9),vy:e.y*7+rt(9),vz:e.z*7+rt(9),s0:.2,s1:.05,life:rt(.45,.2),cols:pp,g:20})}boom(t,e,n){let s=e?1:.55;for(let r=0;r<26*s+8;r++)this.fire.add({x:t.x+rt(1.6),y:t.y+rt(1.6,-.5),z:t.z+rt(1.6),vx:rt(22)*s,vy:rt(24,-3)*s,vz:rt(22)*s,s0:rt(5.4,2)*s,s1:.4,k:1.7,life:rt(.95,.4),cols:fu.fire,drag:3.4,pop:.05});for(let r=0;r<34*s;r++)this.solid.add({...Rr(t),vx:rt(26),vy:rt(30,6),vz:rt(26),s0:rt(.75,.2),s1:.3,life:rt(2.4,1.1),fade:.8,cols:cE,g:30,floor:n});for(let r=0;r<22*s;r++)this.smoke.add({x:t.x+rt(2),y:t.y+rt(2,0),z:t.z+rt(2),vx:rt(12),vy:rt(13,1),vz:rt(12),t:rt(-.12,-.42),s0:.6,s1:rt(4,1.8)*s,k:.45,life:rt(2.2,1),fade:.5,cols:Cr,drag:1.9});for(let r=0;r<(e?9:4);r++)this.stream.push({x:t.x,y:t.y,z:t.z,vx:rt(30),vy:rt(38,14),vz:rt(30),t:0,life:rt(1.1,.6),a:0})}cig(t,e=1){this.smoke.add({...Rr(t),vx:rt(.12),vy:rt(.7,.4),vz:rt(.12),s0:.05*e,s1:rt(.3,.16)*e,k:.6,life:rt(1.5,.9),fade:.4,cols:Cr})}tips(t,e){this.trails.forEach((n,s)=>{let r=n.geometry.attributes.position,o=r.array,a=t[s];if(e?n.k=1:n.k=(n.k||0)-.06,n.visible=n.k>0,n.material.opacity=.55*Math.max(0,n.k),n.on)o.copyWithin(3,0,75);else for(let c=0;c<26;c++)o.set([a.x,a.y,a.z],c*3);o.set([a.x,a.y,a.z],0),n.on=n.visible,r.needsUpdate=!0})}update(t){i.eye.copy(this.cam.position);for(let e of this.stream)for(e.t+=t,e.vy-=26*t,e.x+=e.vx*t,e.y+=e.vy*t,e.z+=e.vz*t,e.a+=t*45;e.a>1;)e.a--,this.smoke.add({...Rr(e),vx:rt(.6),vy:rt(.6),vz:rt(.6),s0:.75,s1:.2,life:1,cols:Cr});this.stream=this.stream.filter(e=>e.t<e.life),this.fire.update(t),this.smoke.update(t),this.solid.update(t)}},Rr=i=>({x:i.x,y:i.y,z:i.z});var ee=(i,t={})=>new ni({color:i,...t}),ut=(i,t,e=0,n=0,s=0)=>{let r=new Ye(i,t);return r.position.set(e,n,s),r},Se=(i,t,e)=>new Mi(i,t,e),Le=(i,t,e,n=10)=>new Fi(i,t,e,n),on=.37,ae=(i,t,e,n,s,r)=>{i.fillStyle=t,i.fillRect(e,n,s,r)},ky=(i,t,e,n,s,r=2)=>{let o=7;i.fillStyle=n;for(let a=0;a<s;a++){o=o*16807%2147483647;let c=o%t;o=o*16807%2147483647,i.fillRect(c,o%e,r,r)}},Ks=[{id:"standard",name:"Service Grey",price:0,note:"As issued.",nose:"#454950",fin:"#a39f98",paint(i,t,e){ae(i,"#918c85",0,0,t,e),ky(i,t,e,"#86817a",130,3),ae(i,"#8f3a2c",0,e*.13,t,5),ae(i,"#5e5a55",0,e*.62,t,2),ae(i,"#d9d4c6",t*.7,e*.3,7,34),ae(i,"#d9d4c6",t*.7+11,e*.3,3,34)}},{id:"cone",name:"Road Works",price:120,note:"Expect delays.",nose:"#ff6a1c",fin:"#ff6a1c",paint(i,t,e){ae(i,"#f8641a",0,0,t,e),ae(i,"#f3efe4",0,e*.16,t,e*.17),ae(i,"#f3efe4",0,e*.52,t,e*.17),ky(i,t,e,"#d9510f",70,3)},extra(i){i.add(ut(Se(1.25,.12,1.25),ee("#e2560f"),0,-1.38,0))}},{id:"pencil",name:"HB",price:220,note:"Makes its point.",nose:"#e2bd86",fin:"#d98a94",noseTip:"#2b2b2e",sides:6,paint(i,t,e){for(let n=0;n<6;n++)ae(i,n%2?"#f0b71d":"#d99b12",n*t/6,0,t/6+1,e);ae(i,"#2f2a22",t*.7,e*.14,6,e*.3),ae(i,"#9aa0a3",0,e*.82,t,e*.09);for(let n=0;n<3;n++)ae(i,"#6f7578",0,e*(.835+n*.025),t,2);ae(i,"#e08d98",0,e*.91,t,e*.1)}},{id:"carrot",name:"Root Vegetable",price:300,note:"Good for the eyes.",nose:"#f27a1a",fin:"#4f9a2c",flame:"green",paint(i,t,e){ae(i,"#ee7418",0,0,t,e);let n=5;for(let s=0;s<26;s++){n=n*16807%2147483647;let r=n%e;n=n*16807%2147483647,ae(i,"#c4560c",n%t,r,12+n%20,2)}},extra(i){for(let t=0;t<9;t++){let e=t/9*6.283,n=ut(new ns(.1,.85,4),ee(t%2?"#3f8a24":"#67b53a"),Math.cos(e)*.36,-1.35,Math.sin(e)*.36);n.rotation.set(Math.sin(e)*2.3,0,-Math.cos(e)*2.3),i.add(n)}}},{id:"soda",name:"Fizzical Damage",price:420,note:"Shaken. Do not open.",nose:"#c9d2d8",fin:"#d4dce1",flame:"fizz",shine:1,flat:1,paint(i,t,e){ae(i,"#7a1fa8",0,0,t,e);for(let[s,r,o]of[[0,.4,1],[0,.9,1],[.5,.4,1],[.5,.9,1]])i.fillStyle="#ff4fa0",i.beginPath(),i.moveTo(s*t,r*e+20),i.bezierCurveTo((s+.17)*t,r*e-26,(s+.33)*t,r*e+30,(s+.5)*t,r*e-8),i.lineTo((s+.5)*t,r*e+6),i.bezierCurveTo((s+.33)*t,r*e+44,(s+.17)*t,r*e-8,s*t,r*e+38),i.fill();for(let s of[.75,.25])i.save(),i.translate(s*t,e*.5),i.rotate(-Math.PI/2),i.font='900 38px Impact, "Arial Black", sans-serif',i.textAlign="center",i.textBaseline="middle",i.lineJoin="round",i.lineWidth=9,i.strokeStyle="#2b0a40",i.strokeText("BURP!",0,2,122),i.fillStyle="#ffe54a",i.fillText("BURP!",0,2,122),i.restore();let n=9;for(let s=0;s<34;s++){n=n*16807%2147483647;let r=n%t;n=n*16807%2147483647,ae(i,s%3?"#c58be6":"#f7e9ff",r,e*.72+n%(e*.24),2+s%2,2+s%2)}for(let[s,r,o]of[[.6,.035,.55],[.645,.015,.4],[.1,.04,.5],[.88,.05,.13]])ae(i,o<.2?`rgba(20,0,40,${o*2})`:`rgba(255,255,255,${o})`,t*s,0,t*r,e);ae(i,"#c9d2d8",0,0,t,e*.035),ae(i,"#c9d2d8",0,e*.965,t,e*.035)},extra(i){let t=new yo({color:"#c3ccd2",specular:"#ffffff",shininess:40,emissive:"#30363a"}),e=ee("#7d878e"),n=ee("#fff6e2",{emissive:"#5a5348"});i.add(ut(Le(.285,on,.2,12),t,0,1.18,0),ut(new Es(.285,.035,5,14).rotateX(Math.PI/2),t,0,1.29,0),ut(Le(.27,.27,.02,12),e,0,1.27,0),ut(Le(on,.27,.12,12),t,0,-1.38,0));let s=new we;s.position.set(0,1.31,-.05),s.rotation.x=-.95,s.add(ut(new Es(.105,.036,5,10).rotateX(Math.PI/2),t,0,0,.2),ut(Se(.17,.045,.16),t,0,0,.05),ut(Le(.04,.04,.07,6),e,0,0,.03)),i.add(s);for(let[r,o,a,c]of[[.02,1.32,.17,.1],[.12,1.33,.13,.075],[-.1,1.33,.14,.08],[.05,1.3,.28,.085],[-.05,1.21,.33,.07],[.09,1.17,.345,.055],[-.055,1.07,.375,.05]])i.add(ut(new Hs(c,6,5),n,r,o,a))}},{id:"shark",name:"Loan Shark",price:600,note:"Terms apply.",nose:"#5e7f95",fin:"#4d6b80",flame:"blue",paint(i,t,e){ae(i,"#5e7f95",0,0,t,e),ae(i,"#dfe5e4",t*.6,0,t*.3,e),ae(i,"#7a1f24",t*.64,e*.13,t*.22,e*.1);for(let n=0;n<7;n++){i.fillStyle="#fff";for(let[s,r]of[[.13,1],[.23,-1]])i.beginPath(),i.moveTo(t*.64+n*t*.0315,e*s),i.lineTo(t*.64+(n+1)*t*.0315,e*s),i.lineTo(t*.64+(n+.5)*t*.0315,e*(s+r*.04)),i.fill()}for(let n of[.6,.88])ae(i,"#fff",t*n,e*.04,8,9),ae(i,"#101418",t*n+2,e*.055,5,6);for(let n=0;n<3;n++)for(let s of[.52,.93])ae(i,"#3a5264",t*s,e*(.3+n*.035),8,3)},extra(i){let t=new Ts;t.moveTo(0,-.5),t.lineTo(0,.45),t.lineTo(-.62,-.5);let e=ut(new Vs(t,{depth:.08,bevelEnabled:!1}),ee("#4d6b80"),.04,.15,-on+.05);e.rotation.y=-Math.PI/2,i.add(e)}},{id:"cow",name:"Holstein",price:800,note:"Free range.",nose:"#e8a9a0",fin:"#f1eee6",paint(i,t,e){ae(i,"#f1eee6",0,0,t,e),i.fillStyle="#26221f";for(let[n,s,r,o]of[[.1,.2,13,20],[.35,.45,16,26],[.62,.22,11,15],[.8,.5,14,22],[.68,.78,15,14],[.12,.75,13,16],[.95,.12,10,12]])i.beginPath(),i.ellipse(n*t,s*e,r,o,n*7,0,7),i.ellipse(n*t+r*.7,s*e+o*.5,r*.6,o*.5,0,0,7),i.fill()},extra(i){for(let t of[-1,1]){let e=ut(new ns(.07,.3,5),ee("#d8c7a0"),t*.3,1.45,0);e.rotation.z=-t*.7;let n=ut(Se(.34,.14,.07),ee("#26221f"),t*.5,1.2,0);n.rotation.z=-t*.3,i.add(e,n)}i.add(ut(Le(.1,.14,.18,6),ee("#d9a53a"),0,.62,on+.1))}},{id:"gold",name:"Employee of the Month",price:1500,note:"Heavier than it looks.",nose:"#fff0a8",fin:"#e0a92a",flame:"gold",glow:"#6b4a08",paint(i,t,e){ae(i,"#e9b431",0,0,t,e);for(let n=0;n<6;n++)ae(i,n%2?"#ffe07a":"#c98f1c",(n*.17+.03)*t,0,t*.05,e);ae(i,"#8f6410",0,e*.14,t,3),ae(i,"#8f6410",0,e*.8,t,3)},extra(i){let t=ee("#e0a92a",{emissive:"#5a3c05"});i.add(ut(new Es(.34,.05,5,12),t,0,1.16,0).rotateX(Math.PI/2));for(let e=0;e<5;e++){let n=e/5*6.283;i.add(ut(new ns(.08,.26,4),t,Math.cos(n)*.35,1.32,Math.sin(n)*.35))}}}],Co={bee:"soda",wave:"selfie",nap:"cowboy",party:"rpg"},lE=i=>Ks.find(t=>t.id===i)||Ks[0],pu=class{constructor(t,e){this.side=t,this.g=new we,e.add(this.g),this.seg=[];let n=new ni({color:"#131214"});for(let a=0;a<10;a++){let c=ut(Le(.045,.045,1,5),n);this.seg.push(c),this.g.add(c)}let s=ee("#f4f1e8",{emissive:"#3b3a36"}),r=this.hand=new we;r.add(ut(new Hs(.135,8,6),s)),r.children[0].scale.set(1,1.1,.75),this.fingers=[-1,0,1].map(a=>{let c=ut(new po(.043,.12,2,5),s,a*.075,.17,0);return c.i=a,c.rotation.z=-a*.22,r.add(c),c});let o=ut(new po(.043,.09,2,5),s,-t*.15,.05,.03);o.rotation.z=t*.95,r.add(o),r.add(ut(Le(.12,.1,.07,8),s,0,-.13,0)),this.g.add(r),this.p=new R,this.a=new R(t*on*.95,.05,.06),this.g.visible=!1,this.k=0}fist(t){this.fingers.forEach(e=>{e.position.y=.17-t*.09,e.position.z=t*.08,e.scale.y=1-t*.35,e.rotation.z=-e.i*.22})}pose(t,e=[0,0,0],n=.35,s=1){if(this.g.visible=s>.02,!this.g.visible)return;let r=this.a,o=this.p.set(r.x+(t[0]-r.x)*s,r.y+(t[1]-r.y)*s,r.z+(t[2]-r.z)*s);this.hand.position.copy(o),this.hand.rotation.set(...e),this.hand.scale.setScalar(Math.min(1,s*1.6));let a=By.set((r.x+o.x)/2+this.side*n*.8,(r.y+o.y)/2-n,(r.z+o.z)/2+n*.35);xn.copy(r);let c=fc.set(0,-.15,0).applyEuler(this.hand.rotation).add(o);this.seg.forEach((l,h)=>{let u=(h+1)/10,f=1-u;_n.set(f*f*r.x+2*f*u*a.x+u*u*c.x,f*f*r.y+2*f*u*a.y+u*u*c.y,f*f*r.z+2*f*u*a.z+u*u*c.z);let d=xn.distanceTo(_n);l.position.copy(xn).add(_n).multiplyScalar(.5),l.scale.set(1,d*1.12,1),l.quaternion.setFromUnitVectors(gu,Hi.copy(_n).sub(xn).normalize()),xn.copy(_n)})}reach(t,e,n,s=1,r=[.35,-.35,.15]){if(this.g.visible=s>.02,!this.g.visible)return;let o=this.a,a=this.p.set(o.x+(t[0]-o.x)*s,o.y+(t[1]-o.y)*s,o.z+(t[2]-o.z)*s),c=fc.set(...e).normalize(),l=Hi.set(...n).addScaledVector(c,-Hi.dot(c)).normalize(),h=this.hand;h.quaternion.setFromRotationMatrix(mu.makeBasis(_n.crossVectors(c,l),c,l)),h.position.copy(a),h.scale.setScalar(Math.min(1,s*1.6));let u=gp.copy(a).addScaledVector(c,-.15),f=Math.min(.55,o.distanceTo(u)*.5),d=By.copy(u).addScaledVector(c,-f),p=zy.set(o.x+this.side*r[0],o.y+r[1],o.z+r[2]);xn.copy(o),this.seg.forEach((x,m)=>{let g=(m+1)/10,y=1-g,S=y*y*y,v=3*y*y*g,M=3*y*g*g,T=g*g*g;_n.set(o.x*S+p.x*v+d.x*M+u.x*T,o.y*S+p.y*v+d.y*M+u.y*T,o.z*S+p.z*v+d.z*M+u.z*T);let _=xn.distanceTo(_n);x.position.copy(xn).add(_n).multiplyScalar(.5),x.scale.set(1,_*1.12,1),x.quaternion.setFromUnitVectors(gu,Hi.copy(_n).sub(xn).normalize()),xn.copy(_n)})}peace(){this.fist(0);let t=this.fingers[1+this.side];t.position.y=.08,t.position.z=.09,t.scale.y=.6,this.fingers[1-this.side].rotation.z=this.side*.4}},By=new R,xn=new R,_n=new R,Hi=new R,fc=new R,gp=new R,zy=new R,mu=new Ht,gu=new R(0,1,0),Ce=(i,t,e)=>(e=Math.max(0,Math.min(1,(e-i)/(t-i))),e*e*(3-2*e)),hE=i=>[i.x,i.y,i.z],mp=(i,t,e)=>i.map((n,s)=>n+(t[s]-n)*e),uc=(i,t)=>{let e=0;for(;e<i.length-1&&i[e+1][0]<=t;)e++;let n=i[e],s=i[Math.min(e+1,i.length-1)];return n===s?n.slice(1):mp(n.slice(1),s.slice(1),Ce(n[0],s[0],t))},Js=(i,t,e=.28)=>Math.min(Ce(0,e,i),1-Ce(t-e,t,i)),Vi=(i,t,e,n,s)=>Ce(i,t,s)*(1-Ce(e,n,s)),js=[{id:"smoke",name:"Last Smoke",price:0,len:8.6,note:"One for the road.",cue:[[.75,"lighter",.8],[2.05,"exhale",.5],[5.5,"exhale",.55],[7.7,"toss",.35]],play(i,t){let e=[-.02,.62,on+.16],n=[-1.02,.16,.1];t.L.fist(.8),t.R.fist(1);let s=uc([[0,-.5,0,.3],[.45,...e],[1.75,...e],[2.25,...n],[4.2,...n],[4.7,...e],[5.25,...e],[5.75,...n],[7.35,...n],[7.55,-.85,.75,.5],[7.78,-1.35,.35,.1],[8.6,-.7,-.25,.1]],i),r=i<1.95||i>4.45&&i<5.5?1:0;t.L.pose(s,[0,0,r?-1.1:.5],.22,Js(i,8.6)),t.R.pose(uc([[0,.5,0,.3],[.55,.2,.42,on+.26],[1.6,.2,.42,on+.26],[2,.55,-.1,.2]],i),[0,0,.9],.3,Js(i,2.1,.25));let o=t.prop.cig;o.visible=i>.15&&i<7.74,o.position.set(s[0]+(r?.1:-.12),s[1]+.14,s[2]+.05),o.rotation.set(0,0,r?-.75:.95),t.prop.lighter.visible=i>.25&&i<1.8,t.prop.lighter.position.copy(t.R.p).add(Hi.set(-.05,.12,.06));let a=Math.max(Ce(.7,.85,i)*(1-Ce(1.5,1.8,i))*1,Ce(4.7,4.95,i)*(1-Ce(5.2,5.5,i))*.5);if(t.glow(a,[0,.62,on+.12]),t.prop.fire.visible=i>.75&&i<1.55,t.prop.fire.position.copy(t.prop.lighter.position).add(Hi.set(0,.17+Math.sin(i*60)*.015,0)),(i>2.1&&i<3.1||i>5.55&&i<6.6)&&t.every(.09)&&t.puff([.08,.7,on+.1],1.5),o.visible&&i>1.2&&t.every(.2,1)&&t.puff([o.position.x-(r?-.1:.12),o.position.y+.1,o.position.z],.55),i>7.74&&i<8.5){let c=i-7.74;o.visible=!0,o.position.set(-1.4-c*3.4,.6+c*2-c*c*9,.1+c*1.2),o.rotation.z=c*22}t.lean(Ce(4.7,5.1,i)*(1-Ce(5.3,5.9,i))*-.05,0)}},{id:"selfie",name:"Holiday Snap",price:0,len:6.4,note:"My good side is the pointy one.",cue:[[.15,"cloth",.35],[1.5,"shutter",.75],[2.15,"shutter",.75],[4,"exhale",.4]],play(i,t){let e=Js(i,6.4),n=Vi(2.4,2.8,3.55,3.85,i),s=Vi(3.55,3.85,4.75,5.05,i),r=Ce(4.75,5.05,i),o=Ce(1.65,1.85,i),a=1-Ce(2.4,2.8,i),c=t.prop.phone,l=uc([[0,.55,-.1,-.25],[.55,.92,1.12,.95],[1.65,.92,1.12,.95],[1.9,.8,1.45,.85],[2.4,.8,1.45,.85],[2.8,.2,.5,.95],[3.55,.2,.5,.95],[3.85,.62,.72,.85],[4.75,.62,.72,.85],[5.05,.92,.3,.55]],i),h=Math.atan2(-l[0],-(l[2]-.2)),u=h*a+(Math.PI+.1)*n+-.25*(1-Ce(3.55,3.85,i)<1?1:0)*s+-.6*r,f=a*.35-n*.75;c.visible=i>.2&&e>.3,c.position.set(l[0],l[1]+.2,l[2]),c.rotation.set(f,u,s*-.08+r*-.35,"YXZ"),t.R.fist(.75),t.R.reach([l[0]+.02,l[1]-.06,l[2]-.02],[.05+r*.5,1,.25*a],[-.9*a-.2,.1,r?.6:-.5*a+.5],e,[.4,-.45,.2]);let d=uc([[0,-.6,-.1,.2],[.8,-.72,.95,.5],[1.65,-.72,.95,.5],[1.85,-.3,1.35,.55],[2.4,-.3,1.35,.55],[2.8,-.52,-.3,.3],[4.75,-.52,-.3,.3],[5.05,-.95,.3,.55]],i);i<2.55?(t.L.peace(),t.L.reach(d,[-.25+o*.5,1,.1],[.1,0,1],e,[.4,-.3,.2])):r<.05?(t.L.fist(1),t.L.reach(d,[.85,-.35,.1],[.2,0,-1],e,[.6,0,0])):(t.L.fist(0),t.L.reach(d,[-.85,.45,.35],[.1,1,.35],e,[.25,-.5,.25])),r>.5&&t.R.fist(.4),t.once(.5,i)&&t.snap();let p=Math.max(1-Math.abs(i-1.56)/.09,1-Math.abs(i-2.21)/.09);t.prop.flash.visible=p>0,t.prop.flash.position.set(l[0]-.1,l[1]+.34,l[2]-.06),t.prop.flash.scale.setScalar(.25+.6*Math.max(0,p)),t.prop.flash.rotation.z=i*9;let x=i>2.95&&i<3.6?Math.sin((i-2.95)*19)*.09:0,m=Vi(5,5.15,5.7,5.95,i);t.lean(-.05*a*e+n*.1,(.12-o*.26)*Ce(.5,.9,i)*a+x),t.hop(m*.09)}},{id:"coffee",name:"Tea Break",price:160,len:6.2,note:"Contractually obliged.",cue:[[1.25,"sip",.7],[3.35,"sip",.6],[4.35,"exhale",.4]],play(i,t){let e=[.34,.05,on+.3],n=[.06,.56,on+.3],s=Ce(.8,1.2,i)*(1-Ce(2,2.4,i))+Ce(2.9,3.3,i)*(1-Ce(3.95,4.3,i)),r=mp(e,n,s),o=Js(i,6.2);t.R.fist(.9),t.L.fist(.6),t.R.pose([r[0]+.2,r[1],r[2]],[0,0,.6+s*.4],.32,o),t.L.pose([r[0]-.2,r[1]-.14,r[2]],[0,0,-1.2],.28,o);let a=t.prop.mug;a.visible=o>.5,a.position.set(...r),a.rotation.set(0,0,s*.55),t.lean(-s*.1,0),t.every(.17)&&t.puff([r[0],r[1]+.22,r[2]],.8)}},{id:"clap",name:"Slow Clap",price:240,len:4.6,note:"Well. Done.",cue:[[.7,"clap",.8],[1.4,"clap",.8],[2.1,"clap",.8],[2.8,"clap",.85],[3.5,"clap",.9]],play(i,t){let e=Js(i,4.6),n=i%.7/.7,s=i>.35&&i<3.75?Math.pow(Math.abs(Math.sin(n*Math.PI)),.7)*.62:.62*Math.min(1,Math.abs(i-.7)*2);for(let[r,o]of[[t.L,-1],[t.R,1]])r.fist(0),r.pose([o*(.075+s),.42,on+.34],[0,o*1.35,-o*.25],.3,e);t.lean(-.03,0),t.hop(n<.12&&i>.6&&i<3.6?.03:0)}},{id:"guitar",name:"Air Guitar Hero",price:380,len:5,note:"Not actually air.",cue:[[.45,"guitar",.85]],play(i,t){let e=Js(i,5),n=Ce(.4,.5,i),s=Math.max(0,Math.min(i,3.6)-.45)*11.74,r=Vi(3.55,3.75,4.6,4.9,i),o=.3+Math.sin(i*2.9)*.07+r*.3,a=Math.cos(o),c=Math.sin(o),l=t.prop.guitar,h=0,u=-.12,f=on+.17;l.visible=e>.4,l.position.set(h,u,f),l.rotation.set(0,0,o),l.scale.setScalar(Math.min(1,e*1.4));let d=(T,_,b)=>[h+T*a-_*c,u+T*c+_*a,f+b],p=Math.cos(s)*(1-r)*n,x=.17*p+(1-n)*.2-r*.02;t.L.fist(.55-.2*p);let m=.35-p*.45;if(t.L.reach(r>.5?[-.62,1.25,.45]:d(-.23,.02+x,.2),r>.5?[-.3,1,.1]:[Math.cos(o-.45-m*.6),Math.sin(o-.45-m*.6),-.12],r>.5?[0,0,1]:[0,-.15,-1],e,[.55,.05,.3]),r>.5)t.L.fist(1),t.L.fingers[0].position.set(-.075,.17,0),t.L.fingers[2].position.set(.075,.17,0),t.L.fingers[0].scale.y=t.L.fingers[2].scale.y=1;else for(let T of t.L.fingers)T.position.x=T.i*.075;let g=[.98,.74,.86,.62],y=Math.floor(s/Math.PI/2),S=Ce(0,.35,s/Math.PI/2-y),v=g[(y+3)%4]+(g[y%4]-g[(y+3)%4])*S+r*Math.sin(i*32)*.02;t.R.fist(.3+.35*Math.abs(Math.sin(s*.5))*(1-r)),t.R.reach(d(v,-.13,.06),[-c-.12,a,.12],[-.1,.1,-1],e,[.5,-.55,.25]);let M=Math.sin(s*.5);t.lean(-.06-r*.14+Math.abs(M)*.07,Math.sin(s*.25)*.11*(1-r)),t.hop(Math.abs(M)*.09*(1-r)*n)}},{id:"cowboy",name:"High Noon",price:520,len:6.4,note:"This airspace ain't big enough.",cue:[[.42,"thud",.22],[.95,"lasso",.75],[2.75,"whoosh",.3],[4.75,"cloth",.3]],play(i,t){let e=Js(i,6.4),n=t.prop.stetson,s=Math.min(1,i/.42),r=Vi(.42,.47,.5,.62,i),o=Vi(4.55,4.85,5.35,5.7,i),a=Ce(6.1,6.4,i);n.visible=!0,n.position.set(0,1.4+(1-s*s)*2.6+a*.9,0),n.rotation.set(o*.42,0,.07+(1-s)*.6),n.scale.set(1+r*.12,1-r*.3,1+r*.12).multiplyScalar(1-a*.98);let c=i*11.5,l=Ce(2.75,3.2,i),h=Ce(3.35,3.8,i),u=Ce(.7,1.05,i),f=l*(1-h),d=.72+Math.cos(c)*.09*(1-l),p=uc([[0,.5,0,.3],[.8,.74,1.42,.25],[2.55,.74,1.42,.25],[2.75,.55,1.5,0],[3,1.05,.95,.4],[3.35,1.05,.95,.4],[3.8,.65,.35,.45],[4.2,.62,.25,.45],[4.75,.6,1.5,.34],[5.35,.62,1.36,.42],[5.75,.9,1.15,.4],[6.4,.55,.1,.3]],i);i<2.55&&i>.7&&(p[0]=d,p[2]+=Math.sin(c)*.09);let x=t.loop,m=u>.02&&h<.97;if(t.prop.rope.visible=m,t.R.fist(i<4.2?.9:.15),t.R.reach(p,i<2.9?[.05,1,0]:i<4.2?[.75,.65,.2]:[-.8,.55,.05],i<4.2?[-.3,0,1]:[-.2,-.75,-.45],e,[.45,-.3,.2]),t.L.fist(1),t.L.reach([-.47,-.38,.28],[.8,-.45,.15],[.2,0,-1],e,[.75,.05,.05]),m){let g=p[0]+Math.cos(c)*.12*(1-l)+f*2,y=p[1]+.62*(1-l)+f*.35,S=p[2]+Math.sin(c)*.12*(1-l)-f*.3,v=(.25+u*.75)*(1-h*.85);x.position.set(g,y,S),x.rotation.set(Math.sin(c)*.22+.25*(1-l),c,Math.cos(c)*.22-l*.5),x.scale.set(v,1,v*(1-f*.2)),xn.set(.62,0,0).multiply(x.scale).applyEuler(x.rotation).add(x.position),t.line(t.R.p,xn)}t.lean(o*.14-Vi(.8,1.1,2.6,2.8,i)*.04,Math.cos(c)*.03*u*(1-l)-f*.1),t.squash(1-r*.05)}},{id:"rpg",name:"Mic Drop",price:700,len:6.6,note:"Never look back at it.",cue:[[.28,"load",.8],[1.3,"boostgo",.55],[2.3,"ohh",.62]],play(i,t){let e=Js(i,6.6,.24),n=t.prop.tube,s=Ce(2.55,2.95,i),r=Vi(1.3,1.34,1.38,1.65,i),o=Ce(.2,.62,i),a=Math.max(0,i-2.35),c=[.62,.5,.42];(i<1.3||!t.goal)&&(t.goal=t.target());let l=t.arms.worldToLocal(zy.copy(t.goal)).sub(gp.set(...c)).normalize();l.x<.12&&(l.x=.12,l.normalize());let h=t.dir;i<.1&&h.set(.1,1,-.4),h.lerp(l,1-Math.exp(-t.dt*(i<1.35?9:3))).normalize(),n.visible=i>.2&&a<.75;let u=(1-o)*.7;if(n.position.set(c[0]+u*.3,c[1]-u*.5,c[2]-u*1.4).addScaledVector(h,-r*.28),n.quaternion.setFromRotationMatrix(mu.makeBasis(_n.crossVectors(xn.copy(h),fc.set(0,0,1).addScaledVector(h,-h.z).normalize()),xn,fc)),n.scale.setScalar(Math.min(1,.2+o)),a>0&&(n.position.x+=a*2.6,n.position.y+=a*2.4-a*a*9,n.position.z-=a*1.2,n.rotateX(a*9),n.scale.setScalar(Math.max(.05,1-a))),t.head.visible=i<1.3,t.once(.22,i))for(let y=0;y<6;y++)t.puff([.6+Math.sin(y*2)*.3,.3+Math.cos(y*2)*.4,-.2],2.4);t.once(1.3,i)&&t.launch(n),i>1.3&&i<1.42&&t.puff(hE(xn.copy(n.position).addScaledVector(h,-1)),3),t.rocketAt((i-1.32)/.62);let f=fc.toArray(),d=(y,S)=>[n.position.x+h.x*y+f[0]*S,n.position.y+h.y*y+f[1]*S,n.position.z+h.z*y+f[2]*S];if(i<2.45){let y=Ce(2.2,2.42,i);t.R.fist(.9),t.R.reach(d(-.06,.2),[h.x*.5-f[0]*.75,h.y*.5-f[1]*.75,h.z*.5-f[2]*.75],[-1,0,.1],e*o,[.5,-.3,.45]),t.L.fist(.8),t.L.reach(mp(d(.42,.17),[-.4,.1,.6],y),[.85,.2+h.y*.3,-.25],[.1,.2,-1],e*o,[.05,-.25,.75])}else{let y=e*(.4+s*.6),S=Math.sin(i*3)*.012;t.L.fist(.6),t.R.fist(.6),t.L.reach([.26,.2+S,on+.24],[1,.22,-.3],[0,-.1,-1],y,[.42,-.3,.55]),t.R.reach([-.26,.06+S,on+.13],[-1,.28,-.25],[0,-.1,-1],y,[.42,-.35,.45])}let p=t.prop.shades,x=Math.min(1,Math.max(0,(i-2.2)/1.15)),m=Math.floor(x*14)/14;p.visible=i>2.2&&i<6.35,p.position.set(0,.93+(1-m)*1.9+Ce(6.1,6.35,i)*1.2,on+.1),p.rotation.set(0,0,(1-m)*.5);let g=Vi(3.35,3.5,3.55,3.8,i);t.lean(-r*.16-Vi(3.6,4.1,5.8,6.2,i)*.13+g*.12,r*-.05+Vi(3.8,4.2,5.8,6.2,i)*.07)}}],Ro=i=>js.find(t=>t.id===i),Ao=class{constructor(t,e={}){this.hooks=e,this.root=new we,this.body=new we,this.root.add(this.body),t.add(this.root),this.X=new R(1,0,0);let n=this.pivot=this.body;this.hull=new we,n.add(this.hull),this.nozzle=ut(Le(.2,.3,.3,10),ee("#1a1918"),0,-1.42,0),n.add(this.nozzle),this.finMat=ee("#8b8781",{emissive:"#ffd21a",emissiveIntensity:0});let s=Se(.07,.62,.42);for(let a=0;a<4;a++){let c=new we;c.rotation.y=a*Math.PI/2+Math.PI/4,c.add(ut(Se(.09,.66,.44),this.finMat,0,-1.12,.5)),c.children[0].rotation.x=0,n.add(c)}this.arms=new we,n.add(this.arms),this.L=new pu(-1,this.arms),this.R=new pu(1,this.arms);let r=document.createElement("canvas");r.width=r.height=32;let o=r.getContext("2d");[["#ff8a1e",15],["#ffb52a",12],["#ffe04a",8],["#fffbe0",4]].forEach(([a,c])=>{o.fillStyle=a,o.beginPath(),o.ellipse(16,16,c*.62,c,0,0,7),o.fill()}),this.halo=new Ye(new bi(1,1.35),new yn({map:du(r),transparent:!0,depthWrite:!1})),this.halo.visible=!1,n.add(this.halo),this.props(),this.setSkin("standard"),this.emote=null,this.t=0,this.tm=[0,0]}props(){let t=this.prop={},e=(N,B)=>(B.visible=!1,this.arms.add(B),t[N]=B,B);e("cig",new we).add(ut(Le(.032,.032,.24,6),ee("#f4efe2",{emissive:"#55524a"})),ut(Le(.034,.034,.08,6),ee("#c97a34"),0,-.15,0),ut(Le(.034,.034,.045,6),new yn({color:"#ff4a1c"}),0,.135,0)),e("lighter",ut(Se(.11,.19,.07),ee("#b3261e",{emissive:"#3a0906"}))),e("fire",ut(Se(.06,.13,.06),new yn({color:"#fff3a0"}))),e("mug",new we).add(ut(Le(.16,.14,.29,10),ee("#efe9dc",{emissive:"#33312c"})),ut(Le(.135,.135,.02,10),ee("#3b2212"),0,.14,0),ut(Le(.163,.158,.06,10),ee("#b3261e"),0,.03,0),ut(new Es(.085,.024,5,8),ee("#efe9dc"),.19,0,0));let r=e("guitar",new we),o=ee("#d3261c",{emissive:"#3a0805"}),a=ee("#f3ecd8",{emissive:"#3b382f"}),c=ee("#17130f"),l=ee("#cfd6da",{emissive:"#3a3e40"}),h=new Ts;h.moveTo(.2,.09),h.bezierCurveTo(.12,.13,.12,.2,.24,.29),h.bezierCurveTo(.28,.36,.14,.38,.02,.32),h.bezierCurveTo(-.12,.24,-.2,.24,-.33,.33),h.bezierCurveTo(-.56,.42,-.72,.24,-.7,0),h.bezierCurveTo(-.7,-.27,-.52,-.42,-.31,-.34),h.bezierCurveTo(-.2,-.26,-.12,-.25,0,-.3),h.bezierCurveTo(.1,-.35,.22,-.3,.17,-.22),h.bezierCurveTo(.1,-.16,.12,-.11,.2,-.09);let u=new Ts;u.moveTo(.14,.09),u.lineTo(.06,.24),u.lineTo(-.12,.17),u.lineTo(-.36,.2),u.lineTo(-.42,-.18),u.lineTo(-.2,-.21),u.lineTo(.05,-.23),u.lineTo(.12,-.09),r.add(ut(new Vs(h,{depth:.1,bevelEnabled:!0,bevelSize:.025,bevelThickness:.025,bevelSegments:1,curveSegments:4}),o,0,0,-.06),ut(new Vs(u,{depth:.014,bevelEnabled:!1}),a,0,0,.066)),r.add(ut(Se(.98,.095,.07),ee("#c99a5c",{emissive:"#2a1d0e"}),.62,0,.055),ut(Se(.98,.085,.02),ee("#4a2c18"),.6,0,.095));for(let N=0;N<8;N++)r.add(ut(Se(.014,.088,.008),l,.24+N*.115-N*N*.002,0,.108));let f=new Ts;f.moveTo(0,-.05),f.lineTo(.1,-.09),f.lineTo(.3,-.02),f.lineTo(.34,.1),f.lineTo(.22,.13),f.lineTo(.06,.09),f.lineTo(0,.05),r.add(ut(new Vs(f,{depth:.055,bevelEnabled:!1}),o,1.1,0,.02));for(let N=0;N<4;N++)r.add(ut(Se(.035,.06,.035),l,1.16+N*.055,.135+N*.005,.045));for(let N of[-.04,-.21])r.add(ut(Se(.065,.21,.03),c,N,0,.09));r.add(ut(Se(.05,.22,.045),l,-.4,0,.085));for(let[N,B]of[[-.42,-.25],[-.55,-.18]])r.add(ut(Le(.035,.035,.05,7).rotateX(Math.PI/2),a,N,B,.09));for(let N=0;N<4;N++)r.add(ut(Se(1.56,.007,.007),l,.37,-.03+N*.02,.118));let d=e("phone",new we),p=document.createElement("canvas");p.width=18,p.height=32,this.shot=p,d.add(ut(Se(.31,.56,.045),ee("#23262c",{emissive:"#101216"}))),this.pic=ut(new bi(.27,.5),new yn({map:du(p)}),0,0,.025),d.add(this.pic,ut(Se(.27,.52,.012),ee("#4f86e0",{emissive:"#12264a"}),0,0,-.024),ut(Se(.12,.15,.03),c,.06,.16,-.035));for(let N of[.125,.195])d.add(ut(Le(.028,.028,.02,7).rotateX(Math.PI/2),l,.06,N,-.055));let x=e("flash",new we),m=new yn({color:"#ffffff",fog:!1});for(let N=0;N<4;N++){let B=ut(Se(1.5,.07,.07),m);B.rotation.set(0,0,N*Math.PI/4),B.scale.x=N%2?.6:1,x.add(B)}x.add(ut(new za(.24),m));let g=e("stetson",new we),y=ee("#a8692f",{emissive:"#24140a"}),S=new Fi(.7,.6,.05,16,1);{let N=S.attributes.position;for(let B=0;B<N.count;B++){let z=N.getX(B),Z=N.getZ(B);N.setY(B,N.getY(B)+Math.pow(Math.abs(z)/.7,2)*.26-Math.pow(Math.abs(Z)/.7,2)*.06),N.setZ(B,Z*1.05)}S.computeVertexNormals()}let v=new Fi(.27,.37,.48,12,1);{let N=v.attributes.position;for(let B=0;B<N.count;B++)N.getY(B)>0&&N.setY(B,N.getY(B)+Math.abs(N.getX(B))*.42-.03-Math.max(0,N.getZ(B))*.25);v.computeVertexNormals()}g.add(ut(S,y,0,0,0),ut(v,y,0,.23,0),ut(Le(.365,.385,.09,12),ee("#3a1d10"),0,.07,0),ut(Se(.1,.09,.03),ee("#ffd23c",{emissive:"#5a4408"}),0,.07,.385));let M=e("rope",new we),T=ee("#e2c27c",{emissive:"#4a3a1c"});this.loop=ut(new Es(.62,.032,5,22).rotateX(Math.PI/2),T),this.cord=[0,1,2,3,4].map(()=>{let N=ut(Le(.028,.028,1,5),T);return M.add(N),N}),M.add(this.loop);let _=e("tube",new we),b=ee("#66733c",{emissive:"#171b0c"}),w=ee("#a8602a",{emissive:"#26140a"});_.add(ut(Le(.075,.075,1.5,9),ee("#4a4d48",{emissive:"#151614"})),ut(Le(.12,.12,.5,9),w,0,-.12,0),ut(Le(.08,.17,.26,9),ee("#33352f"),0,-.82,0),ut(Se(.05,.13,.05),c,0,.45,-.12),ut(Se(.07,.1,.22),c,0,-.04,.17),ut(Se(.07,.1,.2),w,0,.42,.16));let E=()=>{let N=new we;return N.add(ut(Le(.055,.055,.24,7),c,0,0,0),ut(Le(.17,.07,.2,9),b,0,.2,0),ut(new ns(.17,.42,9),b,0,.51,0),ut(Le(.175,.175,.05,9),ee("#ffcf2a",{emissive:"#5a4408"}),0,.29,0)),N};this.head=E(),this.head.position.y=.82,_.add(this.head),this.shell=E();for(let N=0;N<4;N++){let B=ut(Se(.02,.22,.3),c,0,-.1,0);B.rotation.y=N*Math.PI/4,this.shell.add(B)}this.shell.scale.setScalar(1.5),this.dir=new R(0,1,0),this.goal=null,this.from=new R;let I=e("shades",new we),P=.062,D=new yn({color:"#0b0b0d"}),U=new yn({color:"#ffffff"});["kkkkkkkkkkkkkkkkkk","kkkwkwkkkkkwkwkkkk","..kkwkwkk.kkwkwkk.","..kkkwkkk.kkkwkkk.","...kkkkk...kkkkk.."].forEach((N,B)=>{for(let z of N.matchAll(/k+|w/g))I.add(ut(Se(P*z[0].length,P,.05),z[0]==="w"?U:D,(z.index+z[0].length/2-9)*P,(2-B)*P,0))});for(let N of[-1,1])I.add(ut(Se(.03,P,.42),D,N*.54,2*P,-.2))}setSkin(t){let e=lE(t);this.skin=e,this.hull.traverse(a=>{a.geometry?.dispose(),a.material?.map?.dispose(),a.material?.dispose?.()}),this.hull.clear();let n=document.createElement("canvas");n.width=128,n.height=192,e.paint(n.getContext("2d"),128,192);let s=e.sides||12,r=e.glow||"#000000",o=ut(new Fi(on,on,2.42,s,1,!0),e.shine?new yo({map:du(n),specular:"#a8a8b8",shininess:26,emissive:r}):new ni({map:du(n),emissive:r}),0,-.13,0);if(o.rotation.y=Math.PI/2,this.hull.add(o),this.hull.add(ut(new _r(on,s).rotateX(Math.PI/2),ee("#2a2826"),0,-1.34,0)),e.noseTip)this.hull.add(ut(new ns(on,.78,s),ee(e.nose),0,1.47,0),ut(new ns(.115,.24,s),ee(e.noseTip),0,1.76,0));else if(!e.flat){let a=[];for(let c=0;c<=6;c++){let l=c/6*Math.PI/2;a.push(new tt(Math.max(.001,Math.cos(l)*on),Math.sin(l)*.62))}this.hull.add(ut(new Ba(a,s),ee(e.nose,{emissive:r}),0,1.08,0))}e.extra?.(this.hull),this.finMat.color.set(e.fin)}play(t){let e=Ro(t);e&&(this.stop(),this.emote=e,this.t=0,this.ci=0,this.lt=0,this.fired=!1)}stop(){this.emote&&this.hooks.stop?.(this.emote),this.emote=null;for(let t in this.prop)this.prop[t].visible=!1;this.L.g.visible=this.R.g.visible=!1,this.halo.visible=!1,this.goal=null,this.shell.removeFromParent(),this.hull.scale.set(1,1,1),this.body.position.set(0,0,0),this.body.rotation.set(0,0,0)}every(t,e=0){return this.tm[e]+=this.dt,this.tm[e]>t?(this.tm[e]=0,!0):!1}once(t,e){return this.lt<t&&e>=t}world(t){return this.body.localToWorld(new R(...t))}puff(t,e){this.hooks.puff?.(this.world(t),e)}lean(t,e){this.body.rotation.x=t,this.body.rotation.z=e;let n=-1.45;this.body.position.x=Math.sin(e)*n,this.body.position.z=-Math.sin(t)*n,this.body.position.y=n*0+(1-Math.cos(e))*-0}hop(t){this.body.position.y=t}squash(t){this.hull.scale.set(1/Math.sqrt(t),t,1/Math.sqrt(t))}glow(t,e){this.halo.visible=t>.05,this.halo.position.set(...e),this.halo.position.z=on+.02,this.halo.scale.setScalar((.55+t*.5)*(1+Math.sin(this.t*47)*.05)),this.glowK=t}line(t,e){e=gp.copy(e),xn.copy(t),this.cord.forEach((n,s)=>{let r=(s+1)/5;_n.lerpVectors(t,e,r),_n.y-=Math.sin(r*Math.PI)*.12;let o=xn.distanceTo(_n);n.position.copy(xn).add(_n).multiplyScalar(.5),n.scale.set(1,o*1.05,1),n.quaternion.setFromUnitVectors(gu,Hi.copy(_n).sub(xn).normalize()),xn.copy(_n)})}snap(){let t=this.shot.getContext("2d");ae(t,"#8fd0f2",0,0,18,32),ae(t,"#ffffff",2,6,8,2),ae(t,"#ffffff",4,5,4,1),ae(t,"#6fa04a",0,27,18,5),ae(t,this.skin.nose,11,17,7,15),ae(t,this.skin.nose,13,15,5,2),ae(t,"#f4c9a8",0,22,6,10),ae(t,"#f4c9a8",1,20,4,2),ae(t,"#ff3b2e",14,1,2,2),this.pic.material.map.needsUpdate=!0}target(){return this.hooks.aim?.()||this.world([3,-1.4,-5])}launch(t){this.body.updateWorldMatrix(!0,!0),this.head.getWorldPosition(this.from),this.fired=!0,(this.root.parent||this.root).add(this.shell)}rocketAt(t){let e=this.shell;if(!(!this.fired||t<0)){if(t>=1){this.fired=!1,e.removeFromParent(),this.hooks.bang?.(this.goal);return}e.position.lerpVectors(this.from,this.goal,t*(.6+.4*t)),e.quaternion.setFromUnitVectors(gu,Hi.copy(this.goal).sub(this.from).normalize()),t>.1&&this.every(.028,1)&&this.hooks.puff?.(e.position,4.5)}}update(t,e,n,s,r){this.dt=t,this.root.position.copy(e);let o=this.X;o.addScaledVector(n,-o.dot(n)),o.lengthSq()<1e-4&&o.copy(s),o.normalize(),Hi.copy(s).addScaledVector(n,-s.dot(n));let a=Hi.length();if(a>.25&&o.lerp(Hi.divideScalar(a),1-Math.exp(-t*7)).addScaledVector(n,-o.dot(n)).normalize(),_n.crossVectors(o,n),mu.makeBasis(o,n,_n),this.root.quaternion.setFromRotationMatrix(mu),this.glowK=0,this.emote){let c=this.emote;for(this.lt=this.t,this.t+=t;this.ci<c.cue.length&&this.t>=c.cue[this.ci][0];)this.hooks.cue?.(c.cue[this.ci][1],c.cue[this.ci][2],c.id),this.ci++;this.t>=c.len?(this.stop(),this.hooks.end?.(c)):c.play(this.t,this)}}tail(t){return t.set(0,-1.6,0).applyMatrix4(this.root.matrixWorld)}tips(){return this.root.updateMatrixWorld(),[[.52,-1.4,.52],[-.52,-1.4,-.52]].map(t=>new R(...t).applyMatrix4(this.root.matrixWorld))}};function du(i){let t=new Ca(i);return t.magFilter=t.minFilter=Qe,t.generateMipmaps=!1,t.colorSpace=Wn,t}function dc(i,t,e,n){let s=Math.hypot(n.x,n.z)||1,r=n.x/s,o=n.z/s,a=new R().copy(t).addScaledVector(e,.55),c=new R,l=null;for(let[h,u,f]of[[1,.6,-.5],[1,.4,-.9],[1,.8,-.2],[1,-.6,-.5],[.6,.5,-1.4],[1,.3,.1]]){let d=i.ray(a,c.set(r*h-o*u,f,o*h+r*u).normalize(),60);if(d&&d.distance>7){if(d.normal.y>.6)return new R().copy(d.point);l||=new R().copy(d.point)}}return l||a.add(c.set(r-o*.6,-.5,o+r*.6).normalize().multiplyScalar(24))}function Vy(){let i=new we,t=ee("#59613c"),e=ee("#3f452c"),n=ee("#1d1c1a");i.add(ut(Se(3.4,.9,5.6),t,0,-.35,0),ut(Se(3,.5,4.2),t,0,.25,-.3),ut(Se(2.1,.85,2.4),e,0,.85,.3));for(let h of[-1,1]){i.add(ut(Se(.8,1.05,6),n,h*1.75,-.75,0),ut(Se(.95,.12,6.1),t,h*1.75,-.15,0));for(let u=0;u<5;u++)i.add(ut(Le(.38,.38,.86,8).rotateZ(Math.PI/2),e,h*1.77,-.85,(u-2)*1.15))}let s=ut(Le(.13,.16,3.6,8).rotateX(Math.PI/2-.12),e,0,1.15,3);i.add(s,ut(Le(.22,.22,.4,8).rotateX(Math.PI/2-.12),n,0,1.36,4.7),ut(Le(.4,.45,.25,8),t,.4,1.38,0));let r=ut(Le(.02,.02,2.2,4),n,-.8,2.3,-.6);i.add(r),i.add(ut(Se(.05,.5,.8),new yn({color:"#e0382a"}),-.8,3.1,-.2),ut(Se(.34,.26,.34),new yn({color:"#ff5a3c"}),.55,1.62,-.55));let o=[...i.children],a=o.map(h=>[h.material,h.position.clone(),h.rotation.clone()]),c=ee("#1b1a19"),l=new Set([o[2],s,o[o.indexOf(s)+1],o[o.indexOf(s)+2]]);return i.wreck=h=>o.forEach((u,f)=>{let[d,p,x]=a[f];u.material=h?c:d,u.position.copy(p),u.rotation.copy(x),u.visible=!h||f<o.length-3,h&&l.has(u)&&(u.position.x+=1.5,u.position.y-=.25,u.rotation.z+=.35),i.t=0}),i.toss=h=>{if(i.t>1.5)return;i.t+=h;let u=Math.max(0,13*i.t-9*i.t*i.t),f=Math.min(1,i.t/1.44);for(let d of l){let[,p,x]=a[o.indexOf(d)];d.position.set(p.x+1.5*f,p.y-.25*f+u,p.z),d.rotation.set(x.x,x.y,x.z+.35*f+(1-f)*f*5)}},i}var Hy={k:"#17130f",w:"#ffffff",g:"#b9bab6",G:"#77746e",r:"#e0342a",y:"#ffd23c",o:"#ff8412",b:"#57b4ff",n:"#6b3d1c",t:"#c98a4a",s:"#f4f1e8",d:"#66733c"},uE={smoke:["..........g...",".........g....",".........gg...","..........gg..","..........g...",".........g....","..............","tttsssssssoo..","tttsssssssoy..","tttsssssssoo..",".............."],selfie:["...........y..",".........y.y.y","..........yyy.",".kkkkkkk.yywyy",".kbbbbbk..yyy.",".kbbbbbk.y.y.y",".kbbrbbk...y..",".kbrrrbk......",".kbrrrbk......",".kddddbk......",".kkkkkkk......",".kkkgkkk......"],coffee:["...g...g......","..g...g.......","...g...g......","..............",".ssssssssss...",".snnnnnnnnsss.",".ssssssssss.s.",".rrrrrrrrrr.s.",".rrrrrrrrrrss.",".ssssssssss...","..ssssssss...."],clap:[".y....y....y..","..y...y...y...","......y.......","....s.s.......","...ss.sss.....","..sss.ssss....","..sss.sssss...","..ssssGssss...","..ssssGssss...","...ssssGss....","....rrrrr.....","....rrrrr....."],guitar:["...........rr.","...........rrr","..........n.r.",".........n....","..rr....n.....",".rrrr..n......",".rrrwwn.......","..rwwkrr......",".rrwkwrrr.....","rrgwwrrr......","rrrgrrr.......",".rrrrr........"],cowboy:["....tt..tt....","...tttttttt...","...tttttttt...","...tttttttt...","...nnnyynnn...","t..nnnyynnn..t","tt.tttttttt.tt",".tttttttttttt.","..tttttttttt..","....tttttt...."],rpg:["..............",".kkkkkkkkkkkk.","kkwkwkkkwkwkkk","k.kwkwk.kwkwk.","..kkwkk.kkwkk.","...kkk...kkk..","..............",".....y.o......","...o.oyo.y....","....oywyo.....","...yowwwoy....","..o.oywyo.o..."]};function yp(i){let t=uE[i],e=document.createElement("canvas");if(e.width=14,e.height=12,!t)return e;let n=e.getContext("2d"),s=12-t.length>>1;return t.forEach((r,o)=>[...r].forEach((a,c)=>{Hy[a]&&(n.fillStyle=Hy[a],n.fillRect(c,o+s,1,1))})),e}var _p=["Up","Right","Down","Left"],fE=["W","D","S","A"];function yu(i,t,e,{tag:n="div",keys:s=!0,click:r,mark:o}={}){i.textContent="",i.classList.toggle("any",e>=0),i.style.setProperty("--p",Math.max(0,e)),t.forEach((a,c)=>{let l=document.createElement(n);l.className=`sl s${c}${c===e?" on":""}${a?"":" none"}${o?.(c)?" mark":""}`,a?l.append(yp(a.id)):l.append(Object.assign(document.createElement("i"),{textContent:"+"})),s&&l.append(Object.assign(document.createElement("kbd"),{textContent:fE[c]})),r&&(l.setAttribute("aria-label",`${_p[c]}: ${a?a.name:"empty"}`),l.onclick=()=>r(c)),i.append(l)})}var os=i=>document.getElementById(i);function Gy({D:i,save:t,missile:e,fx:n,snd:s,num:r,input:o,puffAt:a,look:c}){let l={skins:{list:Ks,own:()=>i.skins,used:()=>i.skin,use:w=>{i.skin=w},icon:y,show(w){e.stop(),e.setSkin(w),a()}},emotes:{list:js,own:()=>i.emotes,used:()=>null,icon:w=>yp(w.id),show:w=>e.play(w)}},h="skins",u="standard",f=-1,d=null,p=null,x=i.emotes4,m=()=>l[h],g=()=>s.play("click",.28);function y(w){let E=document.createElement("canvas"),I=document.createElement("canvas");I.width=128,I.height=192,w.paint(I.getContext("2d"),128,192),E.width=13,E.height=17;let P=E.getContext("2d");return P.imageSmoothingEnabled=!1,P.fillStyle=w.fin,P.fillRect(0,12,13,4),P.drawImage(I,74,0,44,192,3,4,7,13),P.fillStyle=w.nose,P.fillRect(3,2,7,3),P.fillRect(4,1,5,1),w.noseTip&&(P.fillStyle=w.noseTip),P.fillRect(5,0,3,1),E}function S(){f=-1,d=null,u=m().used()||(h==="emotes"?i.emote:m().list[0].id)}function v(w,E){let I=x.indexOf(E);I>=0&&(x[I]=x[w]),x[w]=E,f=-1,d=null,u=E,t.write(),s.play("click",.4,.8)}function M(w){if(d)v(w,d);else if(f===w)f=-1;else if(f>=0){let E=x[f];x[f]=x[w],x[w]=E,f=-1,E&&(u=E),t.write(),s.play("click",.4,.8)}else f=w,x[w]&&(u=x[w],m().show(u)),g();b(),os("slots").children[w]?.focus({preventScroll:!0})}function T(w){let E=m().own().includes(w.id);u=w.id,d=null,h==="emotes"&&f>=0&&E&&v(f,w.id),b(),os("goods").querySelector(".sel")?.focus({preventScroll:!0}),m().show(w.id)}function _(){let w=m(),E=w.list.find(P=>P.id===u),I=w.own();if(I.includes(E.id))h==="emotes"&&(d=d===E.id?null:E.id);else{if(i.scrap<E.price)return;if(i.scrap-=E.price,I.push(E.id),h==="emotes"){let P=f>=0?f:x.indexOf(null);P>=0?v(P,E.id):d=E.id}}w.use&&(w.use(E.id),c()),t.write(),s.play("click",.4,.8),b(),w.show(E.id)}function b(){let w=m(),E=os("goods"),I=w.own(),P=w.used(),D=E.scrollTop;document.querySelectorAll(".tabs button").forEach(q=>q.classList.toggle("on",q.dataset.tab===h)),document.querySelectorAll(".scrap").forEach(q=>{q.textContent=`${r(i.scrap)} scrap`}),os("shop").dataset.tab=h,E.textContent="";for(let q of w.list){let ot=document.createElement("button"),Mt=I.includes(q.id),Vt=h==="emotes"?x.indexOf(q.id):-1,Y=document.createElement("span"),ct=document.createElement("em");ot.className=`good${Mt?" own":""}${q.id===u?" sel":""}${Vt>=0||q.id===P?" in":""}`,Y.textContent=q.name,ct.textContent=Vt>=0?_p[Vt]:q.id===P?"In use":Mt?"Owned":r(q.price),ot.append(w.icon(q),Y,ct),ot.onclick=()=>T(q),E.append(ot)}E.scrollTop=D;let U=w.list.find(q=>q.id===u)||w.list[0],N=I.includes(U.id),B=os("gBuy"),z=!N&&i.scrap<U.price,Z,W=z;N?h!=="emotes"?(W=U.id===P,Z=W?"In use":"Use"):(W=x.includes(U.id),Z=W?"In the ring":d?"Cancel":"Put in ring"):Z=z?`${r(U.price-i.scrap)} short`:`Buy, ${r(U.price)}`,B.disabled=W,B.textContent=Z,os("gText").firstChild.textContent=U.name,os("gText").lastChild.textContent=U.note,h==="emotes"&&(yu(os("slots"),x.map(q=>q?Ro(q):null),f,{tag:"button",keys:!o.touch,click:M,mark:q=>d||f>=0&&q!==f}),os("slotTip").textContent=d?"Tap a slot for it":f>=0?"Now tap an emote, or a slot to swap":o.touch?"Hold Emote in flight, slide to one":"Hold E in flight, pick with WASD")}return document.querySelectorAll(".tabs button").forEach(w=>{w.onclick=()=>{h=w.dataset.tab,S(),e.stop(),e.setSkin(i.skin),g(),b()}}),os("gBuy").onclick=_,{get tab(){return h},get back(){return p},open(w=null){p=w,S(),b()},left(){p=null,e.stop(),e.setSkin(i.skin)}}}function Wy(i,t=4){let e=o=>i[Math.max(0,Math.min(i.length-1,o))],n=[];for(let o=0;o<i.length-1;o++){let a=e(o-1),c=e(o),l=e(o+1),h=e(o+2),u=Math.hypot(l[0]-c[0],l[1]-c[1],l[2]-c[2]),f=Math.max(1,Math.round(u/t));for(let d=0;d<f;d++){let p=d/f,x=p*p,m=x*p,g=[];for(let y=0;y<4;y++){let S=a[y]??12,v=c[y]??12,M=l[y]??12,T=h[y]??12;g.push(y===3?v+(M-v)*p:.5*(2*v+(M-S)*p+(2*S-5*v+4*M-T)*x+(3*v-S-3*M+T)*m))}n.push(g)}}let s=e(i.length-1);n.push([s[0],s[1],s[2],s[3]??12]);let r=0;n[0].s=0;for(let o=1;o<n.length;o++)r+=Math.hypot(n[o][0]-n[o-1][0],n[o][1]-n[o-1][1],n[o][2]-n[o-1][2]),n[o].s=r;return n.length_m=r,n}function Xy(i,t,e,n,s=-1,r=30){let o=1e18,a=0,c=s<0?0:Math.max(0,s-r),l=s<0?i.length:Math.min(i.length,s+r);for(let h=c;h<l;h++){let u=i[h],f=(u[0]-t)**2+(u[1]-e)**2+(u[2]-n)**2;f<o&&(o=f,a=h)}return{i:a,d:Math.sqrt(o)}}function Po(i,t){let e=1;for(;e<i.length-1&&i[e].s<t;)e++;let n=i[e-1],s=i[e],r=Math.max(0,Math.min(1,(t-n.s)/(s.s-n.s||1))),o=[0,1,2].map(c=>n[c]+(s[c]-n[c])*r),a=Math.hypot(s[0]-n[0],s[1]-n[1],s[2]-n[2])||1;return{p:o,d:[0,1,2].map(c=>(s[c]-n[c])/a),i:e}}var tn=1/120,$e={thrust:64,gravity:25,turn:4.4,drag:.0017,crash:21,land:15,slide:16,stand:1.45,outside:1.6,radius:.5,len:.95},Rn=(i=0,t=0,e=0)=>new R(i,t,e),_u=Rn(0,1,0),xp=Rn(0,-1,0),ri=Rn(),as=Rn(),dE=Rn(),an=Rn(),vp=Rn(),pc=Rn(),mc=Rn(),xu=Rn(),Qs=Rn(),gc=(i,t,e)=>i<t?t:i>e?e:i,qy=i=>Math.atan2(Math.sin(i),Math.cos(i)),yc=class{constructor(t,e){this.world=t,this.meta=e,this.route=e.route,this.tune=$e,this.pos=Rn(),this.vel=Rn(),this.nose=Rn(),this.side=Rn(),this.spot=Rn(),this.ev=[],this.target=new R(...e.target.p),this.reset()}reset(){let t=this.meta.start;this.home(Rn(...t.p),t.yaw),Object.assign(this,{time:0,tick:0,state:"ready",style:0,crashes:0,prog:0,progS:0,cp:0,near:99,contact:0,topSpeed:0,burns:0,shieldT:0,spotProg:0,skim:0,skimT:0,skimD:0,skimN:99,scorch:0,scorchT:0,turn:0,turnT:0,threadCd:0,threadIn:0,fast:0,fall:0,lateS:-99,composed:!1,lastTurn:-9,ev:[],log:{}})}home(t,e){let n=this.world.ray(ri.copy(t).setY(t.y+1),xp,200);this.pos.copy(t),n&&(this.pos.y=n.point.y+$e.stand),this.vel.set(0,0,0),this.nose.copy(_u),this.view=e,this.side.set(Math.cos(e),0,-Math.sin(e)),this.landed=!0,this.thrusting=!1,this.warn=0,this.burn=null,this.spot.copy(this.pos),this.spotYaw=e}emit(t,e={}){this.ev.push({type:t,...e})}award(t,e){e=Math.round(e),!(e<4)&&(this.style+=e,this.log[t]=(this.log[t]||0)+e,this.emit("style",{name:t,pts:e}))}launch(){this.state==="ready"&&(this.state="fly",this.emit("launch"))}respawn(){let t=this.spotProg;this.home(this.spot.clone(),this.spotYaw),this.prog=t,this.progS=this.route[t].s,this.state="fly",this.contact=this.fall=0,this.skim=this.scorch=this.turn=0,this.emit("respawn")}crash(t){this.state==="fly"&&(this.state="dead",this.crashes++,this.emit("crash",{reason:t,speed:this.vel.length()}),this.vel.set(0,0,0),this.thrusting=!1)}turnNose(t,e){let n=this.nose,s=this.side,r=$e.turn*tn;if(!t){Qs.set(Math.cos(this.view),0,-Math.sin(this.view)),Qs.addScaledVector(n,-Qs.dot(n));let o=Qs.length();o>.35&&s.copy(Qs).divideScalar(o)}if(e&&(ri.crossVectors(s,n),n.multiplyScalar(Math.cos(r*e)).addScaledVector(ri,Math.sin(r*e))),t){ri.copy(n);let o=Math.cos(r*t),a=Math.sin(r*t);n.multiplyScalar(o).addScaledVector(s,a),s.multiplyScalar(o).addScaledVector(ri,-a)}n.normalize(),s.addScaledVector(n,-s.dot(n)).normalize()}turnView(){let t=this.vel,e=this.nose,n=-Math.sin(this.view),s=-Math.cos(this.view),r=Math.hypot(t.x,t.z),o=Math.min(1.6,r*.05)/(r||1),a=t.x*o,c=t.z*o;if(e.x*n+e.z*s>-.25){let u=this.landed?.8:.55;a+=e.x*u,c+=e.z*u}let l=Math.hypot(a,c);if(l<.12)return;let h=qy(Math.atan2(-a,-c)-this.view);this.view=qy(this.view+gc(h*2.6*Math.min(1,l),-2.4,2.4)*tn)}stand(t,e){t||e?(pc.copy(this.nose),this.turnNose(t,e),this.nose.y<.5&&this.nose.copy(pc)):this.nose.lerp(_u,1-Math.exp(-tn*7)).normalize(),this.turnView()}step(t){if(this.tick++,this.state==="dead"||this.state==="done"||this.state==="watch"){this.state==="dead"&&(this.time+=tn);return}let e=gc(t.x||0,-1,1),n=gc(t.y||0,-1,1),s=!!t.go,r=this.vel;if(this.state==="ready"){this.stand(e,n);return}if(this.time+=tn,s&&!this.thrusting&&(this.burns++,this.emit("burn")),this.thrusting=s,this.landed){if(!s){this.stand(e,n),this.movers();return}this.landed=!1,this.emit("takeoff")}this.turnNose(e,n);let o=dE.copy(r).normalize();s&&r.addScaledVector(this.nose,$e.thrust*tn),r.y-=$e.gravity*tn;let a=r.length();if(r.multiplyScalar(1-$e.drag*a*tn),this.topSpeed=Math.max(this.topSpeed,a),this.fall=Math.max(-r.y,this.fall-30*tn),a>28){let c=Math.acos(gc(o.dot(as.copy(r).normalize()),-1,1))/tn;c>1.05&&(this.turn+=(c-.8)*a*tn*1.5,this.turnT=.25,this.lastTurn=this.time)}this.contact=Math.max(0,this.contact-tn),this.move(),this.turnView(),this.state==="fly"&&(this.tick%4===0&&this.score(tn*4),this.state==="fly"&&this.pos.distanceTo(this.target)<(this.meta.target.r||5)&&this.progS>this.route.at(-1).s-90&&this.win())}move(){let t=this.vel,e=this.pos,n=t.length()*tn;if(n>.02){an.copy(t).normalize();let r=this.world.ray(e,an,n+$e.radius*.8);if(r){if(this.touch(an.copy(r.normal),r.mat),this.state!=="fly"){e.copy(r.point);return}an.copy(t).normalize();let o=t.length()*tn;this.world.ray(e,an,o+.1)||e.addScaledVector(t,tn)}else e.addScaledVector(t,tn)}else e.addScaledVector(t,tn);let s=this.landed?0:$e.len;for(let r=-1;r<=1;r+=2){vp.copy(e).addScaledVector(this.nose,r*s);let o=this.world.closest(vp,$e.radius);if(o&&o.distance<$e.radius){an.copy(vp).sub(o.point);let a=an.length();if(a<1e-4?an.copy(o.normal):an.divideScalar(a),an.dot(as.copy(e).sub(o.point))<0&&an.negate(),e.addScaledVector(an,$e.radius-o.distance+.002),this.touch(an,o.mat),this.state!=="fly"||this.landed)return}}this.movers()}movers(){let t=this.pos;for(let e of this.meta.movers||[])for(let n of wr(e,this.time)){let s=$e.radius+.25;if(ri.set(t.x-n.c[0],t.y-n.c[1],t.z-n.c[2]),Math.abs(ri.x)+Math.abs(ri.y)+Math.abs(ri.z)>n.h[0]+n.h[1]+n.h[2]+4)continue;let r=0,o=!0,a=1e9,c=0,l=1,h=[0,0,0];for(let u=0;u<3;u++){let f=ri.x*n.q[u][0]+ri.y*n.q[u][1]+ri.z*n.q[u][2],d=Math.abs(f)-n.h[u];d>0&&(o=!1,r+=d*d,h[u]=Math.sign(f)*d),-d<a&&(a=-d,c=u,l=Math.sign(f)||1)}if(o||r<s*s){if(o)an.set(...n.q[c]).multiplyScalar(l),t.addScaledVector(an,a+s);else{let f=Math.sqrt(r);an.set(0,0,0);for(let d=0;d<3;d++)an.addScaledVector(as.set(...n.q[d]),h[d]/f);t.addScaledVector(an,s-f+.01)}let u=wr(e,this.time+tn).find(f=>Math.hypot(f.c[0]-n.c[0],f.c[1]-n.c[1],f.c[2]-n.c[2])<2);if(u?(pc.set(u.c[0]-n.c[0],u.c[1]-n.c[1],u.c[2]-n.c[2]).divideScalar(tn),this.vel.sub(pc),this.touch(an,3,!0),this.vel.add(pc)):this.touch(an,3,!0),this.state!=="fly")return}}}inWay(t){return(this.meta.movers||[]).some(e=>{if(!e.a)return!1;as.set(...e.b).sub(mc.set(...e.a));let n=gc(xu.copy(t).sub(mc).dot(as)/(as.lengthSq()||1),0,1);return xu.addScaledVector(as,-n).length()<(e.w||Math.max(...e.size))/2+3})}touch(t,e,n){let s=this.vel,r=-s.dot(t);if(r<=0)return;Qs.copy(s).addScaledVector(t,r);let o=Qs.length(),a=this.nose.y>.55||s.length()<6,c=this.time<this.shieldT;if(!n&&t.y>.7&&e!==5&&!this.thrusting&&a&&r<$e.land&&o<$e.slide){let l=this.world.ray(ri.copy(this.pos).addScaledVector(_u,.5),xp,6);if(l){s.set(0,0,0),this.landed=!0,this.pos.y=l.point.y+$e.stand,this.inWay(this.pos)||(this.spot.copy(this.pos),this.spotYaw=this.view,this.spotProg=this.prog),this.emit("land",{hard:r,mat:e}),this.fall>26&&this.progS>this.lateS+40&&(this.award("LATE BURN",60+(this.fall-26)*6),this.lateS=this.progS),this.fall=0;return}}if(e===5){this.crash("water");return}if(r>$e.crash+(c&&!n?22:0)){this.crash(n?"mover":"wall");return}this.landed=!1,s.addScaledVector(t,r*1.2),o>.1&&s.addScaledVector(Qs,-Math.min(.5,.25*r/o)),this.contact<=0&&this.emit("bump",{vn:r,mat:e,n:t.clone()}),this.contact=.12}score(t){let e=this.vel.length(),n=this.pos,s=Xy(this.route,n.x,n.y,n.z,this.prog,45);this.prog=s.i,this.progS=this.route[this.prog].s;let r=this.meta.checkpoints;for(;s.d<45&&this.cp<r.length-1&&this.progS>r[this.cp+1];){this.cp++;let l=Po(this.route,r[this.cp]),h=this.world.ray(ri.set(...l.p),xp,120);h&&h.mat!==5&&(this.spot.copy(h.point).y+=$e.stand,this.spotYaw=Math.atan2(-l.d[0],-l.d[2]),this.spotProg=l.i),this.emit("checkpoint",{i:this.cp})}let o=this.route[s.i];n.y-o[1]>(this.meta.ceil||60)||Math.hypot(n.x-o[0],n.z-o[2])>(this.meta.range||130)?(this.warn+=t,this.warn>$e.outside&&this.crash("airspace")):this.warn=Math.max(0,this.warn-t*.5);let c=this.world.closest(n,9);if(this.near=c?c.distance:99,this.nearPoint=c?c.point:null,!this.landed){if(e>26&&c&&c.distance<7.5&&(this.skim+=Math.pow(1.12-c.distance/7.5,1.4)*e*t*3.2,this.skimT=.28,this.skimD+=t),e>32&&c&&(this.skimN=Math.min(this.skimN,c.distance)),(this.skimT-=t)<=0&&this.skim&&(this.skimD<.3&&this.skimN<7.5?this.award("NEAR MISS",30+(7.5-this.skimN)*18):this.award(this.skim>180?"WALL HUGGER":"SKIM",Math.min(this.skim,450)),this.skim=this.skimD=0,this.skimN=99),this.thrusting&&e>15){as.copy(this.nose).negate();let l=this.world.ray(n,as,7);l&&(this.scorch+=t*240,this.scorchT=.3),this.burn=l?l.point.clone():null}else this.burn=null;if((this.scorchT-=t)<=0&&this.scorch&&(this.award("SCORCH",Math.min(this.scorch,360)),this.scorch=0),(this.turnT-=t)<=0&&this.turn&&(this.turn>22&&this.award("HARD TURN",Math.min(this.turn*1.3,320)),this.turn=0),e>62?(this.fast+=t)>1.2&&(this.award("FLAT OUT",75),this.fast=-1.2):this.fast=0,this.threadCd-=t,e>28&&this.threadCd<=0){an.copy(this.vel).normalize(),mc.crossVectors(an,_u).normalize(),xu.crossVectors(mc,an);let l=d=>{let p=this.world.ray(n,d,13);if(!p)return 0;let x=this.world.ray(n,as.copy(d).negate(),13);return x?p.distance+x.distance:0},h=l(mc),u=l(xu),f=Math.min(h||99,u||99);f<21?(this.threadIn=(this.threadIn||0)+t)>.03&&(this.award("THREADED",40+(21-f)*12),this.threadCd=1.4,this.threadIn=0):this.threadIn=0}}}flush(){this.skim&&this.award("SKIM",Math.min(this.skim,450)),this.scorch&&this.award("SCORCH",Math.min(this.scorch,360)),this.turn>22&&this.award("HARD TURN",Math.min(this.turn*1.3,320)),this.skim=this.scorch=this.turn=0}win(){this.state="done",this.flush(),this.award("DIRECT HIT",200),this.vel.length()>55&&this.award("FULL SEND",120),this.time-this.lastTurn<.6&&this.award("LAST SECOND",100),this.crashes||this.award("CLEAN RUN",250),this.emit("win")}};var Io=Math.pow(2,-24),_c=Symbol("SKIP_GENERATION"),vu={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[_c]:!1};function He(i,t,e){return e.min.x=t[i],e.min.y=t[i+1],e.min.z=t[i+2],e.max.x=t[i+3],e.max.y=t[i+4],e.max.z=t[i+5],e}function xc(i){let t=-1,e=-1/0;for(let n=0;n<3;n++){let s=i[n+3]-i[n];s>e&&(e=s,t=n)}return t}function Sp(i,t,e){for(let n=0;n<3;n++){let s=t[i+2*n],r=t[i+2*n+1],o=s-r,a=s+r;o<e[n]&&(e[n]=o),a>e[n+3]&&(e[n+3]=a)}}function Su(i){let t=i[3]-i[0],e=i[4]-i[1],n=i[5]-i[2];return 2*(t*e+e*n+n*t)}function ye(i,t){return t[i+15]===65535}function Re(i,t){return t[i+6]}function Oe(i,t){return t[i+14]}function Te(i){return i+8}function Ee(i,t){let e=t[i+6];return i+e*8}function Lo(i,t){return t[i+7]}function Mu(i,t,e,n,s){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,h=-1/0,u=1/0,f=1/0,d=1/0,p=-1/0,x=-1/0,m=-1/0,g=i.offset||0;for(let y=(t-g)*6,S=(t+e-g)*6;y<S;y+=6){let v=i[y+0],M=i[y+1],T=v-M,_=v+M;T<r&&(r=T),_>c&&(c=_),v<u&&(u=v),v>p&&(p=v);let b=i[y+2],w=i[y+3],E=b-w,I=b+w;E<o&&(o=E),I>l&&(l=I),b<f&&(f=b),b>x&&(x=b);let P=i[y+4],D=i[y+5],U=P-D,N=P+D;U<a&&(a=U),N>h&&(h=N),P<d&&(d=P),P>m&&(m=P)}n[0]=r,n[1]=o,n[2]=a,n[3]=c,n[4]=l,n[5]=h,s[0]=u,s[1]=f,s[2]=d,s[3]=p,s[4]=x,s[5]=m}var ls=8,bp=8,Mp=new Int32Array(ls),cs=new Float32Array(ls*6),Do=new Float32Array(ls*6),Gi=new Float32Array(6),bu=new Float32Array(6),tr=new Int32Array(bp),$y=new Float32Array(bp*6);function gE(i,t,e,n){for(let s=0;s<3;s++){let r=t[i+2*s],o=t[i+2*s+1],a=r-o,c=r+o;a<e[n+s]&&(e[n+s]=a),c>e[n+s+3]&&(e[n+s+3]=c)}}function Zy(i,t){let e=i[t+3]-i[t],n=i[t+4]-i[t+1],s=i[t+5]-i[t+2];return 2*(e*n+n*s+s*e)}function Jy(i,t,e,n,s,r){let o=-1,a=0;if(r===0)o=xc(t),o!==-1&&(a=(t[o]+t[o+3])/2);else if(r===1)o=xc(i),o!==-1&&(a=yE(e,n,s,o));else if(r===2){let c=Su(i),l=1.25*s,h=e.offset||0,u=(n-h)*6,f=(n+s-h)*6;for(let d=0;d<3;d++){let p=t[d],g=(t[d+3]-p)/ls;if(s<bp){for(let y=0;y<s;y++){let S=u+y*6,v=e[S+2*d],M=y;for(;M>0&&e[tr[M-1]+2*d]>v;)tr[M]=tr[M-1],M--;tr[M]=S}for(let y=0;y<3;y++)Gi[y]=1/0,Gi[y+3]=-1/0,bu[y]=1/0,bu[y+3]=-1/0;for(let y=s-1;y>=0;y--)Sp(tr[y],e,bu),$y.set(bu,y*6);for(let y=0;y<s-1;y++){Sp(tr[y],e,Gi);let S=e[tr[y+1]+2*d];if(e[tr[y]+2*d]===S)continue;let v=y+1,M=s-v,T=Su(Gi)/c,_=Zy($y,v*6)/c,b=1+1.25*(T*v+_*M);b<l&&(o=d,l=b,a=S)}}else{for(let v=0;v<ls;v++){Mp[v]=0;for(let M=0;M<3;M++)cs[v*6+M]=1/0,cs[v*6+M+3]=-1/0}for(let v=u;v<f;v+=6){let _=~~((e[v+2*d]-p)/g);_>=ls&&(_=ls-1),Mp[_]++,gE(v,e,cs,_*6)}let y=(ls-1)*6;for(let v=0;v<6;v++)Do[y+v]=cs[y+v];for(let v=ls-2;v>=0;v--){let M=v*6,T=M+6;for(let _=0;_<3;_++)Do[M+_]=Math.min(cs[M+_],Do[T+_]),Do[M+_+3]=Math.max(cs[M+_+3],Do[T+_+3])}let S=0;for(let v=0;v<ls-1;v++){let M=v*6,T=Mp[v];if(T!==0)for(let I=0;I<3;I++)S===0?(Gi[I]=cs[M+I],Gi[I+3]=cs[M+I+3]):(Gi[I]=Math.min(Gi[I],cs[M+I]),Gi[I+3]=Math.max(Gi[I+3],cs[M+I+3]));S+=T;let _=0,b=0;S!==0&&(_=Su(Gi)/c);let w=s-S;w!==0&&(b=Zy(Do,M+6)/c);let E=1+1.25*(_*S+b*w);E<l&&(o=d,l=E,a=p+g+v*g)}}}}else typeof r=="function"?{axis:o,pos:a}=r(i,t,e,n,s,e.offset):console.warn(`BVH: Invalid build strategy value ${r} used.`);return{axis:o,pos:a}}function yE(i,t,e,n){let s=0,r=i.offset;for(let o=t,a=t+e;o<a;o++)s+=i[(o-r)*6+n*2];return s/e}function Ky(i,t,e,n,s,r){let o=n,a=n+s-1,c=r.pos,l=r.axis*2,h=e.offset||0;for(;;){for(;o<=a&&e[(o-h)*6+l]<c;)o++;for(;o<=a&&e[(a-h)*6+l]>=c;)a--;if(o<a){for(let u=0;u<t;u++){let f=i[o*t+u];i[o*t+u]=i[a*t+u],i[a*t+u]=f}for(let u=0;u<6;u++){let f=o-h,d=a-h,p=e[f*6+u];e[f*6+u]=e[d*6+u],e[d*6+u]=p}o++,a--}else return o}}var _E=Math.pow(2,32),No=new Float32Array(6),Tu=new Float32Array(6);function xE(i,t,e,n,s,r){let{maxDepth:o,verbose:a,targetLeafSize:c,_strictLeafSize:l=1/0,strategy:h,onProgress:u,useSharedArrayBuffer:f=!1}=s,d=i.primitiveBuffer,p=i.primitiveBufferStride,x=f?SharedArrayBuffer:ArrayBuffer,m=new x(32*Math.max(1,2*Math.ceil(n)-1)),g=new Float32Array(m),y=new Uint32Array(m),S=new Uint16Array(m),v=0,M=!1;return Mu(t,e,n,No,Tu),b(e,n,0),m.slice(0,v*32);function T(w){u&&u((w-r.offset)/r.count)}function _(w,E,I){let P=w*2;y[w+6]=E,S[P+14]=I,S[P+15]=65535,T(E+I)}function b(w,E,I){let P=v++,D=P*8;g.set(No,D),!M&&I>=o&&(M=!0,a&&console.warn(`BVH: Max depth of ${o} reached when generating BVH. Consider increasing maxDepth.`));let U=E>l;if(E<=c&&!U||I>=o){_(D,w,E);return}let N=Jy(No,Tu,t,w,E,h),B=N.axis===-1?-1:Ky(d,p,t,w,E,N);if(N.axis===-1||B===w||B===w+E){if(!U){_(D,w,E);return}N.axis=Math.max(0,xc(No)),B=w+Math.max(1,Math.floor(E/2))}y[D+7]=N.axis;let z=B-w;Mu(t,w,z,No,Tu),b(w,z,I+1);let Z=v-P;if(Z>_E)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");y[D+6]=Z;let W=E-z;Mu(t,B,W,No,Tu),b(B,W,I+1)}}function jy(i,t){let e=i.getRootRanges(t.range),n=e[0],s=e[e.length-1],r={offset:n.offset,count:s.offset+s.count-n.offset},o=new Float32Array(6*r.count);o.offset=r.offset,i.computePrimitiveBounds(r.offset,r.count,o),i._roots=e.map(a=>xE(i,o,a.offset,a.count,t,r))}var er=class{constructor(t){this._getNewPrimitive=t,this._primitives=[]}getPrimitive(){let t=this._primitives;return t.length===0?this._getNewPrimitive():t.pop()}releasePrimitive(t){this._primitives.push(t)}};var Tp=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let t=[],e=null;this.setBuffer=n=>{e&&t.push(e),e=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{e=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,t.length!==0&&this.setBuffer(t.pop())}}},ue=new Tp;var nr,Fo,Uo=[],Eu=new er(()=>new Ue);function Qy(i,t,e,n,s,r){nr=Eu.getPrimitive(),Fo=Eu.getPrimitive(),Uo.push(nr,Fo),ue.setBuffer(i._roots[t]);let o=Ep(0,i.geometry,e,n,s,r);ue.clearBuffer(),Eu.releasePrimitive(nr),Eu.releasePrimitive(Fo),Uo.pop(),Uo.pop();let a=Uo.length;return a>0&&(Fo=Uo[a-1],nr=Uo[a-2]),o}function Ep(i,t,e,n,s=null,r=0,o=0){let{float32Array:a,uint16Array:c,uint32Array:l}=ue,h=i*2;if(ye(h,c)){let f=Re(i,l),d=Oe(h,c);return He(i,a,nr),n(f,d,!1,o,r+i/8,nr)}else{let E=function(P){let{uint16Array:D,uint32Array:U}=ue,N=P*2;for(;!ye(N,D);)P=Te(P),N=P*2;return Re(P,U)},I=function(P){let{uint16Array:D,uint32Array:U}=ue,N=P*2;for(;!ye(N,D);)P=Ee(P,U),N=P*2;return Re(P,U)+Oe(N,D)},f=Te(i),d=Ee(i,l),p=f,x=d,m,g,y,S;if(s&&(y=nr,S=Fo,He(p,a,y),He(x,a,S),m=s(y),g=s(S),g<m)){p=d,x=f;let P=m;m=g,g=P,y=S}y||(y=nr,He(p,a,y));let v=ye(p*2,c),M=e(y,v,m,o+1,r+p/8),T;if(M===2){let P=E(p),U=I(p)-P;T=n(P,U,!0,o+1,r+p/8,y)}else T=M&&Ep(p,t,e,n,s,r,o+1);if(T)return!0;S=Fo,He(x,a,S);let _=ye(x*2,c),b=e(S,_,g,o+1,r+x/8),w;if(b===2){let P=E(x),U=I(x)-P;w=n(P,U,!0,o+1,r+x/8,S)}else w=b&&Ep(x,t,e,n,s,r,o+1);return!!w}}var vc=new ue.constructor,wu=new ue.constructor,ir=new er(()=>new Ue),Oo=new Ue,ko=new Ue,Ap=new Ue,Cp=new Ue,Rp=!1;function t_(i,t,e,n){if(Rp)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");Rp=!0;let s=i._roots,r=t._roots,o,a=0,c=0,l=new Ht().copy(e).invert();for(let h=0,u=s.length;h<u;h++){vc.setBuffer(s[h]),c=0;let f=ir.getPrimitive();He(0,vc.float32Array,f),f.applyMatrix4(l);for(let d=0,p=r.length;d<p&&(wu.setBuffer(r[d]),o=Wi(0,0,e,l,n,a,c,0,0,f),wu.clearBuffer(),c+=r[d].byteLength/32,!o);d++);if(ir.releasePrimitive(f),vc.clearBuffer(),a+=s[h].byteLength/32,o)break}return Rp=!1,o}function Wi(i,t,e,n,s,r=0,o=0,a=0,c=0,l=null,h=!1){let u,f;h?(u=wu,f=vc):(u=vc,f=wu);let d=u.float32Array,p=u.uint32Array,x=u.uint16Array,m=f.float32Array,g=f.uint32Array,y=f.uint16Array,S=i*2,v=t*2,M=ye(S,x),T=ye(v,y),_=!1;if(T&&M)h?_=s(Re(t,g),Oe(t*2,y),Re(i,p),Oe(i*2,x),c,o+t/8,a,r+i/8):_=s(Re(i,p),Oe(i*2,x),Re(t,g),Oe(t*2,y),a,r+i/8,c,o+t/8);else if(T){let b=ir.getPrimitive();He(t,m,b),b.applyMatrix4(e);let w=Te(i),E=Ee(i,p);He(w,d,Oo),He(E,d,ko);let I=b.intersectsBox(Oo),P=b.intersectsBox(ko);_=I&&Wi(t,w,n,e,s,o,r,c,a+1,b,!h)||P&&Wi(t,E,n,e,s,o,r,c,a+1,b,!h),ir.releasePrimitive(b)}else{let b=Te(t),w=Ee(t,g);He(b,m,Ap),He(w,m,Cp);let E=l.intersectsBox(Ap),I=l.intersectsBox(Cp);if(E&&I)_=Wi(i,b,e,n,s,r,o,a,c+1,l,h)||Wi(i,w,e,n,s,r,o,a,c+1,l,h);else if(E)if(M)_=Wi(i,b,e,n,s,r,o,a,c+1,l,h);else{let P=ir.getPrimitive();P.copy(Ap).applyMatrix4(e);let D=Te(i),U=Ee(i,p);He(D,d,Oo),He(U,d,ko);let N=P.intersectsBox(Oo),B=P.intersectsBox(ko);_=N&&Wi(b,D,n,e,s,o,r,c,a+1,P,!h)||B&&Wi(b,U,n,e,s,o,r,c,a+1,P,!h),ir.releasePrimitive(P)}else if(I)if(M)_=Wi(i,w,e,n,s,r,o,a,c+1,l,h);else{let P=ir.getPrimitive();P.copy(Cp).applyMatrix4(e);let D=Te(i),U=Ee(i,p);He(D,d,Oo),He(U,d,ko);let N=P.intersectsBox(Oo),B=P.intersectsBox(ko);_=N&&Wi(w,D,n,e,s,o,r,c,a+1,P,!h)||B&&Wi(w,U,n,e,s,o,r,c,a+1,P,!h),ir.releasePrimitive(P)}}return _}var Au=new class{constructor(){let i=null,t=null,e=null,n=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(r,o)=>{if(n)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=o,this.buffer=i=r._roots[o],this.uint16Array=e=new Uint16Array(i),this.uint32Array=t=new Uint32Array(i)},this.reset=()=>{this.root=null,this.buffer=i=null,this.uint16Array=e=null,this.uint32Array=t=null},this.getRangeStart=r=>{let o=r*2;for(;!ye(o,e);)r=Te(r),o=r*2;return Re(r,t)},this.getRangeEnd=r=>{let o=r*2;for(;!ye(o,e);)r=Ee(r,t),o=r*2;return Re(r,t)+Oe(o,e)};let s=(r,o,a)=>{let c=o*2,l=ye(c,e);if(!r(a,l,o)&&!l){let u=Te(o),f=Ee(o,t);s(r,u,a+1),s(r,f,a+1)}};this.traverseBuffer=r=>{if(n)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");n=!0;try{s(r,0,0)}finally{n=!1}},this.traverse=r=>{this.traverseBuffer((o,a,c)=>{if(a){let l=c*2,h=t[c+6],u=e[l+14];return r(o,a,new Float32Array(i,c*4,6),h,u)}else{let l=Lo(c,t);return r(o,a,new Float32Array(i,c*4,6),l)}})}}};var e_="0.10.1";var n_=new Ue,Bo=new Float32Array(6);typeof window<"u"&&(window.__THREE_MESH_BVH__?console.warn("three-mesh-bvh: Multiple instances of three-mesh-bvh being imported."):window.__THREE_MESH_BVH__=e_);var Cu=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(t){t={...vu,...t},jy(this,t)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(t,e,n,s){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,h=-1/0;for(let u=t,f=t+e;u<f;u++){this.writePrimitiveBounds(u,Bo,0);let[d,p,x,m,g,y]=Bo;d<r&&(r=d),m>c&&(c=m),p<o&&(o=p),g>l&&(l=g),x<a&&(a=x),y>h&&(h=y)}return n[s+0]=r,n[s+1]=o,n[s+2]=a,n[s+3]=c,n[s+4]=l,n[s+5]=h,n}computePrimitiveBounds(t,e,n){let s=n.offset||0;for(let r=t,o=t+e;r<o;r++){this.writePrimitiveBounds(r,Bo,0);let[a,c,l,h,u,f]=Bo,d=(a+h)/2,p=(c+u)/2,x=(l+f)/2,m=(h-a)/2,g=(u-c)/2,y=(f-l)/2,S=(r-s)*6;n[S+0]=d,n[S+1]=m+(Math.abs(d)+m)*Io,n[S+2]=p,n[S+3]=g+(Math.abs(p)+g)*Io,n[S+4]=x,n[S+5]=y+(Math.abs(x)+y)*Io}return n}shiftPrimitiveOffsets(t){let e=this._indirectBuffer;if(e){if(e.BYTES_PER_ELEMENT===2&&e.some(n=>n+t>=2**16)){let n=e.buffer.constructor;e=new Uint32Array(new n(4*e.length)),e.set(this._indirectBuffer),this._indirectBuffer=e}for(let n=0,s=e.length;n<s;n++)e[n]+=t}else{let n=this._roots;for(let s=0;s<n.length;s++){let r=n[s],o=new Uint32Array(r),a=new Uint16Array(r),c=r.byteLength/32;for(let l=0;l<c;l++){let h=8*l,u=2*h;ye(u,a)&&(o[h+6]+=t)}}}}traverse(t,e=0){Au.setBVH(this,e),Au.traverse(t),Au.reset()}refit(){let t=this._roots;for(let e=0,n=t.length;e<n;e++){let s=t[e],r=new Uint32Array(s),o=new Uint16Array(s),a=new Float32Array(s),c=s.byteLength/32;for(let l=c-1;l>=0;l--){let h=l*8,u=h*2;if(ye(u,o)){let d=Re(h,r),p=Oe(u,o);this.writePrimitiveRangeBounds(d,p,Bo,0),a.set(Bo,h)}else{let d=Te(h),p=Ee(h,r);for(let x=0;x<3;x++){let m=a[d+x],g=a[d+x+3],y=a[p+x],S=a[p+x+3];a[h+x]=m<y?m:y,a[h+x+3]=g>S?g:S}}}}}getBoundingBox(t){return t.makeEmpty(),this._roots.forEach(n=>{He(0,new Float32Array(n),n_),t.union(n_)}),t}shapecast(t){let{boundsTraverseOrder:e,intersectsBounds:n,intersectsRange:s,intersectsPrimitive:r,scratchPrimitive:o,iterate:a}=t;if(s&&r){let u=s;s=(f,d,p,x,m)=>u(f,d,p,x,m)?!0:a(f,d,this,r,p,x,o)}else s||(r?s=(u,f,d,p)=>a(u,f,this,r,d,p,o):s=(u,f,d)=>d);let c=!1,l=0,h=this._roots;for(let u=0,f=h.length;u<f;u++){let d=h[u];if(c=Qy(this,u,n,s,e,l),c)break;l+=d.byteLength/32}return c}bvhcast(t,e,n){let{intersectsRanges:s}=n;return t_(this,t,e,s)}};function i_(){return typeof SharedArrayBuffer<"u"}function Pp(i){return i.index?i.index.count:i.attributes.position.count}function sr(i){return Pp(i)/3}function SE(i,t=ArrayBuffer){return i>65535?new Uint32Array(new t(4*i)):new Uint16Array(new t(2*i))}function s_(i,t){if(!i.index){let e=i.attributes.position.count,n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,s=SE(e,n);i.setIndex(new je(s,1));for(let r=0;r<e;r++)s[r]=r}}function ME(i,t,e){let n=Pp(i)/e,s=t||i.drawRange,r=s.start/e,o=(s.start+s.count)/e,a=Math.max(0,r),c=Math.min(n,o)-a;return{offset:Math.floor(a),count:Math.floor(c)}}function bE(i,t){return i.groups.map(e=>({offset:e.start/t,count:e.count/t}))}function Ip(i,t,e){let n=ME(i,t,e),s=bE(i,e);if(!s.length)return[n];let r=[],o=n.offset,a=n.offset+n.count,c=Pp(i)/e,l=[];for(let f of s){let{offset:d,count:p}=f,x=d,m=isFinite(p)?p:c-d,g=d+m;x<a&&g>o&&(l.push({pos:Math.max(o,x),isStart:!0}),l.push({pos:Math.min(a,g),isStart:!1}))}l.sort((f,d)=>f.pos!==d.pos?f.pos-d.pos:f.type==="end"?-1:1);let h=0,u=null;for(let f of l){let d=f.pos;h!==0&&d!==u&&r.push({offset:u,count:d-u}),h+=f.isStart?1:-1,u=d}return r}function TE(i,t){let e=i[i.length-1],n=e.offset+e.count>2**16,s=i.reduce((l,h)=>l+h.count,0),r=n?4:2,o=t?new SharedArrayBuffer(s*r):new ArrayBuffer(s*r),a=n?new Uint32Array(o):new Uint16Array(o),c=0;for(let l=0;l<i.length;l++){let{offset:h,count:u}=i[l];for(let f=0;f<u;f++)a[c+f]=h+f;c+=u}return a}var Ru=class extends Cu{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(t){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(t){}constructor(t,e={}){if(t.isBufferGeometry){if(t.index&&t.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(e.useSharedArrayBuffer&&!i_())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=t,this.resolvePrimitiveIndex=e.indirect?n=>this._indirectBuffer[n]:n=>n,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,e={...vu,...e},e[_c]||this.init(e)}init(t){let{geometry:e,primitiveStride:n}=this;if(t.indirect){let s=Ip(e,t.range,n),r=TE(s,t.useSharedArrayBuffer);this._indirectBuffer=r}else s_(e,t);super.init(t),!e.boundingBox&&t.setBoundingBox&&(e.boundingBox=this.getBoundingBox(new Ue))}getRootRanges(t){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:Ip(this.geometry,t,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}};var gi=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(t,e){let n=1/0,s=-1/0;for(let r=0,o=t.length;r<o;r++){let c=t[r][e];n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}setFromPoints(t,e){let n=1/0,s=-1/0;for(let r=0,o=e.length;r<o;r++){let a=e[r],c=t.dot(a);n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}isSeparated(t){return this.min>t.max||t.min>this.max}};gi.prototype.setFromBox=(function(){let i=new R;return function(e,n){let s=n.min,r=n.max,o=1/0,a=-1/0;for(let c=0;c<=1;c++)for(let l=0;l<=1;l++)for(let h=0;h<=1;h++){i.x=s.x*c+r.x*(1-c),i.y=s.y*l+r.y*(1-l),i.z=s.z*h+r.z*(1-h);let u=e.dot(i);o=Math.min(u,o),a=Math.max(u,a)}this.min=o,this.max=a}})();var EE=(function(){let i=new R,t=new R,e=new R;return function(s,r,o){let a=s.start,c=i,l=r.start,h=t;e.subVectors(a,l),i.subVectors(s.end,s.start),t.subVectors(r.end,r.start);let u=e.dot(h),f=h.dot(c),d=h.dot(h),p=e.dot(c),m=c.dot(c)*d-f*f,g,y;m!==0?g=(u*f-p*d)/m:g=0,y=(u+g*f)/d,o.x=g,o.y=y}})(),Sc=(function(){let i=new tt,t=new R,e=new R;return function(s,r,o,a){EE(s,r,i);let c=i.x,l=i.y;if(c>=0&&c<=1&&l>=0&&l<=1){s.at(c,o),r.at(l,a);return}else if(c>=0&&c<=1){l<0?r.at(0,a):r.at(1,a),s.closestPointToPoint(a,!0,o);return}else if(l>=0&&l<=1){c<0?s.at(0,o):s.at(1,o),r.closestPointToPoint(o,!0,a);return}else{let h;c<0?h=s.start:h=s.end;let u;l<0?u=r.start:u=r.end;let f=t,d=e;if(s.closestPointToPoint(u,!0,t),r.closestPointToPoint(h,!0,e),f.distanceToSquared(u)<=d.distanceToSquared(h)){o.copy(f),a.copy(u);return}else{o.copy(h),a.copy(d);return}}}})(),r_=(function(){let i=new R,t=new R,e=new Xn,n=new Jn;return function(r,o){let{radius:a,center:c}=r,{a:l,b:h,c:u}=o;if(n.start=l,n.end=h,n.closestPointToPoint(c,!0,i).distanceTo(c)<=a||(n.start=l,n.end=u,n.closestPointToPoint(c,!0,i).distanceTo(c)<=a)||(n.start=h,n.end=u,n.closestPointToPoint(c,!0,i).distanceTo(c)<=a))return!0;let x=o.getPlane(e);if(Math.abs(x.distanceToPoint(c))<=a){let g=x.projectPoint(c,t);if(o.containsPoint(g))return!0}return!1}})();var wE=["x","y","z"],Rs=1e-15,o_=Rs*Rs;function wi(i){return Math.abs(i)<Rs}var Pn=class extends Zn{constructor(...t){super(...t),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new R),this.satBounds=new Array(4).fill().map(()=>new gi),this.points=[this.a,this.b,this.c],this.plane=new Xn,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new Jn,this.needsUpdate=!0}intersectsSphere(t){return r_(t,this)}update(){let t=this.a,e=this.b,n=this.c,s=this.points,r=this.satAxes,o=this.satBounds,a=r[0],c=o[0];this.getNormal(a),c.setFromPoints(a,s);let l=r[1],h=o[1];l.subVectors(t,e),h.setFromPoints(l,s);let u=r[2],f=o[2];u.subVectors(e,n),f.setFromPoints(u,s);let d=r[3],p=o[3];d.subVectors(n,t),p.setFromPoints(d,s);let x=l.length(),m=u.length(),g=d.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,x<Rs?m<Rs||g<Rs?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(n)):m<Rs?g<Rs?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(t)):g<Rs&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(e)),this.plane.setFromNormalAndCoplanarPoint(a,t),this.needsUpdate=!1}};Pn.prototype.closestPointToSegment=(function(){let i=new R,t=new R,e=new Jn;return function(s,r=null,o=null){this.needsUpdate&&this.update();let{start:a,end:c}=s,l=this.points,h,u=1/0,f=this.plane.distanceToPoint(a),d=this.plane.distanceToPoint(c);if(f*d<0&&this.plane.intersectLine(s,i)!==null&&this.containsPoint(i))return r&&r.copy(i),o&&o.copy(i),0;for(let p=0;p<3;p++){let x=(p+1)%3;e.start.copy(l[p]),e.end.copy(l[x]),Sc(e,s,i,t),h=i.distanceToSquared(t),h<u&&(u=h,r&&r.copy(i),o&&o.copy(t))}return this.closestPointToPoint(a,i),h=a.distanceToSquared(i),h<u&&(u=h,r&&r.copy(i),o&&o.copy(a)),this.closestPointToPoint(c,i),h=c.distanceToSquared(i),h<u&&(u=h,r&&r.copy(i),o&&o.copy(c)),Math.sqrt(u)}})();Pn.prototype.intersectsTriangle=(function(){let i=new Pn,t=new gi,e=new gi,n=new R,s=new R,r=new R,o=new R,a=new Jn,c=new Jn,l=new R,h=new tt,u=new tt;function f(S,v,M,T){let _=n;!S.isDegenerateIntoPoint&&!S.isDegenerateIntoSegment?_.copy(S.plane.normal):_.copy(v.plane.normal);let b=S.satBounds,w=S.satAxes;for(let P=1;P<4;P++){let D=b[P],U=w[P];if(t.setFromPoints(U,v.points),D.isSeparated(t)||(o.copy(_).cross(U),t.setFromPoints(o,S.points),e.setFromPoints(o,v.points),t.isSeparated(e)))return!1}let E=v.satBounds,I=v.satAxes;for(let P=1;P<4;P++){let D=E[P],U=I[P];if(t.setFromPoints(U,S.points),D.isSeparated(t)||(o.crossVectors(_,U),t.setFromPoints(o,S.points),e.setFromPoints(o,v.points),t.isSeparated(e)))return!1}return M&&(T||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),M.start.set(0,0,0),M.end.set(0,0,0)),!0}function d(S,v,M,T,_,b,w,E,I,P,D){let U=w/(w-E);P.x=T+(_-T)*U,D.start.subVectors(v,S).multiplyScalar(U).add(S),U=w/(w-I),P.y=T+(b-T)*U,D.end.subVectors(M,S).multiplyScalar(U).add(S)}function p(S,v,M,T,_,b,w,E,I,P,D){if(_>0)d(S.c,S.a,S.b,T,v,M,I,w,E,P,D);else if(b>0)d(S.b,S.a,S.c,M,v,T,E,w,I,P,D);else if(E*I>0||w!=0)d(S.a,S.b,S.c,v,M,T,w,E,I,P,D);else if(E!=0)d(S.b,S.a,S.c,M,v,T,E,w,I,P,D);else if(I!=0)d(S.c,S.a,S.b,T,v,M,I,w,E,P,D);else return!0;return!1}function x(S,v,M,T){let _=v.degenerateSegment,b=S.plane.distanceToPoint(_.start),w=S.plane.distanceToPoint(_.end);return wi(b)?wi(w)?f(S,v,M,T):(M&&(M.start.copy(_.start),M.end.copy(_.start)),S.containsPoint(_.start)):wi(w)?(M&&(M.start.copy(_.end),M.end.copy(_.end)),S.containsPoint(_.end)):S.plane.intersectLine(_,n)!=null?(M&&(M.start.copy(n),M.end.copy(n)),S.containsPoint(n)):!1}function m(S,v,M){let T=v.a;return wi(S.plane.distanceToPoint(T))&&S.containsPoint(T)?(M&&(M.start.copy(T),M.end.copy(T)),!0):!1}function g(S,v,M){let T=S.degenerateSegment,_=v.a;return T.closestPointToPoint(_,!0,n),_.distanceToSquared(n)<o_?(M&&(M.start.copy(_),M.end.copy(_)),!0):!1}function y(S,v,M,T){if(S.isDegenerateIntoSegment)if(v.isDegenerateIntoSegment){let _=S.degenerateSegment,b=v.degenerateSegment,w=s,E=r;_.delta(w),b.delta(E);let I=n.subVectors(b.start,_.start),P=w.x*E.y-w.y*E.x;if(wi(P))return!1;let D=(I.x*E.y-I.y*E.x)/P,U=-(w.x*I.y-w.y*I.x)/P;if(D<0||D>1||U<0||U>1)return!1;let N=_.start.z+w.z*D,B=b.start.z+E.z*U;return wi(N-B)?(M&&(M.start.copy(_.start).addScaledVector(w,D),M.end.copy(_.start).addScaledVector(w,D)),!0):!1}else return v.isDegenerateIntoPoint?g(S,v,M):x(v,S,M,T);else{if(S.isDegenerateIntoPoint)return v.isDegenerateIntoPoint?v.a.distanceToSquared(S.a)<o_?(M&&(M.start.copy(S.a),M.end.copy(S.a)),!0):!1:v.isDegenerateIntoSegment?g(v,S,M):m(v,S,M);if(v.isDegenerateIntoPoint)return m(S,v,M);if(v.isDegenerateIntoSegment)return x(S,v,M,T)}}return function(v,M=null,T=!1){this.needsUpdate&&this.update(),v.isExtendedTriangle?v.needsUpdate&&v.update():(i.copy(v),i.update(),v=i);let _=y(this,v,M,T);if(_!==void 0)return _;let b=this.plane,w=v.plane,E=w.distanceToPoint(this.a),I=w.distanceToPoint(this.b),P=w.distanceToPoint(this.c);wi(E)&&(E=0),wi(I)&&(I=0),wi(P)&&(P=0);let D=E*I,U=E*P;if(D>0&&U>0)return!1;let N=b.distanceToPoint(v.a),B=b.distanceToPoint(v.b),z=b.distanceToPoint(v.c);wi(N)&&(N=0),wi(B)&&(B=0),wi(z)&&(z=0);let Z=N*B,W=N*z;if(Z>0&&W>0)return!1;s.copy(b.normal),r.copy(w.normal);let q=s.cross(r),ot=0,Mt=Math.abs(q.x),Vt=Math.abs(q.y);Vt>Mt&&(Mt=Vt,ot=1),Math.abs(q.z)>Mt&&(ot=2);let ct=wE[ot],At=this.a[ct],Ft=this.b[ct],vt=this.c[ct],Ot=v.a[ct],Be=v.b[ct],Bt=v.c[ct];if(p(this,At,Ft,vt,D,U,E,I,P,h,a))return f(this,v,M,T);if(p(v,Ot,Be,Bt,Z,W,N,B,z,u,c))return f(this,v,M,T);if(h.y<h.x){let ne=h.y;h.y=h.x,h.x=ne,l.copy(a.start),a.start.copy(a.end),a.end.copy(l)}if(u.y<u.x){let ne=u.y;u.y=u.x,u.x=ne,l.copy(c.start),c.start.copy(c.end),c.end.copy(l)}return h.y<u.x||u.y<h.x?!1:(M&&(u.x>h.x?M.start.copy(c.start):M.start.copy(a.start),u.y<h.y?M.end.copy(c.end):M.end.copy(a.end)),!0)}})();Pn.prototype.distanceToPoint=(function(){let i=new R;return function(e){return this.closestPointToPoint(e,i),e.distanceTo(i)}})();Pn.prototype.distanceToTriangle=(function(){let i=new R,t=new R,e=["a","b","c"],n=new Jn,s=new Jn;return function(o,a=null,c=null){let l=a||c?n:null;if(this.intersectsTriangle(o,l,!0))return(a||c)&&(a&&l.getCenter(a),c&&l.getCenter(c)),0;let h=1/0;for(let u=0;u<3;u++){let f,d=e[u],p=o[d];this.closestPointToPoint(p,i),f=p.distanceToSquared(i),f<h&&(h=f,a&&a.copy(i),c&&c.copy(p));let x=this[d];o.closestPointToPoint(x,i),f=x.distanceToSquared(i),f<h&&(h=f,a&&a.copy(x),c&&c.copy(i))}for(let u=0;u<3;u++){let f=e[u],d=e[(u+1)%3];n.set(this[f],this[d]);for(let p=0;p<3;p++){let x=e[p],m=e[(p+1)%3];s.set(o[x],o[m]),Sc(n,s,i,t);let g=i.distanceToSquared(t);g<h&&(h=g,a&&a.copy(i),c&&c.copy(t))}}return Math.sqrt(h)}})();var un=class{constructor(t,e,n){this.isOrientedBox=!0,this.min=new R,this.max=new R,this.matrix=new Ht,this.invMatrix=new Ht,this.points=new Array(8).fill().map(()=>new R),this.satAxes=new Array(3).fill().map(()=>new R),this.satBounds=new Array(3).fill().map(()=>new gi),this.alignedSatBounds=new Array(3).fill().map(()=>new gi),this.needsUpdate=!1,t&&this.min.copy(t),e&&this.max.copy(e),n&&this.matrix.copy(n)}set(t,e,n){this.min.copy(t),this.max.copy(e),this.matrix.copy(n),this.needsUpdate=!0}copy(t){this.min.copy(t.min),this.max.copy(t.max),this.matrix.copy(t.matrix),this.needsUpdate=!0}};un.prototype.update=(function(){return function(){let t=this.matrix,e=this.min,n=this.max,s=this.points;for(let l=0;l<=1;l++)for(let h=0;h<=1;h++)for(let u=0;u<=1;u++){let f=1*l|2*h|4*u,d=s[f];d.x=l?n.x:e.x,d.y=h?n.y:e.y,d.z=u?n.z:e.z,d.applyMatrix4(t)}let r=this.satBounds,o=this.satAxes,a=s[0];for(let l=0;l<3;l++){let h=o[l],u=r[l],f=1<<l,d=s[f];h.subVectors(a,d),u.setFromPoints(h,s)}let c=this.alignedSatBounds;c[0].setFromPointsField(s,"x"),c[1].setFromPointsField(s,"y"),c[2].setFromPointsField(s,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();un.prototype.intersectsBox=(function(){let i=new gi;return function(e){this.needsUpdate&&this.update();let n=e.min,s=e.max,r=this.satBounds,o=this.satAxes,a=this.alignedSatBounds;if(i.min=n.x,i.max=s.x,a[0].isSeparated(i)||(i.min=n.y,i.max=s.y,a[1].isSeparated(i))||(i.min=n.z,i.max=s.z,a[2].isSeparated(i)))return!1;for(let c=0;c<3;c++){let l=o[c],h=r[c];if(i.setFromBox(l,e),h.isSeparated(i))return!1}return!0}})();un.prototype.intersectsTriangle=(function(){let i=new Pn,t=new Array(3),e=new gi,n=new gi,s=new R;return function(o){this.needsUpdate&&this.update(),o.isExtendedTriangle?o.needsUpdate&&o.update():(i.copy(o),i.update(),o=i);let a=this.satBounds,c=this.satAxes;t[0]=o.a,t[1]=o.b,t[2]=o.c;for(let f=0;f<3;f++){let d=a[f],p=c[f];if(e.setFromPoints(p,t),d.isSeparated(e))return!1}let l=o.satBounds,h=o.satAxes,u=this.points;for(let f=0;f<3;f++){let d=l[f],p=h[f];if(e.setFromPoints(p,u),d.isSeparated(e))return!1}for(let f=0;f<3;f++){let d=c[f];for(let p=0;p<4;p++){let x=h[p];if(s.crossVectors(d,x),e.setFromPoints(s,t),n.setFromPoints(s,u),e.isSeparated(n))return!1}}return!0}})();un.prototype.closestPointToPoint=(function(){return function(t,e){return this.needsUpdate&&this.update(),e.copy(t).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),e}})();un.prototype.distanceToPoint=(function(){let i=new R;return function(e){return this.closestPointToPoint(e,i),e.distanceTo(i)}})();un.prototype.distanceToBox=(function(){let i=["x","y","z"],t=new Array(12).fill().map(()=>new Jn),e=new Array(12).fill().map(()=>new Jn),n=new R,s=new R;return function(o,a=0,c=null,l=null){if(this.needsUpdate&&this.update(),this.intersectsBox(o))return(c||l)&&(o.getCenter(s),this.closestPointToPoint(s,n),o.clampPoint(n,s),c&&c.copy(n),l&&l.copy(s)),0;let h=a*a,u=o.min,f=o.max,d=this.points,p=1/0;for(let m=0;m<8;m++){let g=d[m];s.copy(g).clamp(u,f);let y=g.distanceToSquared(s);if(y<p&&(p=y,c&&c.copy(g),l&&l.copy(s),y<h))return Math.sqrt(y)}let x=0;for(let m=0;m<3;m++)for(let g=0;g<=1;g++)for(let y=0;y<=1;y++){let S=(m+1)%3,v=(m+2)%3,M=g<<S|y<<v,T=1<<m|g<<S|y<<v,_=d[M],b=d[T];t[x].set(_,b);let E=i[m],I=i[S],P=i[v],D=e[x],U=D.start,N=D.end;U[E]=u[E],U[I]=g?u[I]:f[I],U[P]=y?u[P]:f[P],N[E]=f[E],N[I]=g?u[I]:f[I],N[P]=y?u[P]:f[P],x++}for(let m=0;m<=1;m++)for(let g=0;g<=1;g++)for(let y=0;y<=1;y++){s.x=m?f.x:u.x,s.y=g?f.y:u.y,s.z=y?f.z:u.z,this.closestPointToPoint(s,n);let S=s.distanceToSquared(n);if(S<p&&(p=S,c&&c.copy(n),l&&l.copy(s),S<h))return Math.sqrt(S)}for(let m=0;m<12;m++){let g=t[m];for(let y=0;y<12;y++){let S=e[y];Sc(g,S,n,s);let v=n.distanceToSquared(s);if(v<p&&(p=v,c&&c.copy(n),l&&l.copy(s),v<h))return Math.sqrt(v)}}return Math.sqrt(p)}})();var Lp=class extends er{constructor(){super(()=>new Pn)}},Kn=new Lp;var Mc=new R,Dp=new R;function a_(i,t,e={},n=0,s=1/0){let r=n*n,o=s*s,a=1/0,c=null;if(i.shapecast({boundsTraverseOrder:h=>(Mc.copy(t).clamp(h.min,h.max),Mc.distanceToSquared(t)),intersectsBounds:(h,u,f)=>f<a&&f<o,intersectsTriangle:(h,u)=>{h.closestPointToPoint(t,Mc);let f=t.distanceToSquared(Mc);return f<a&&(Dp.copy(Mc),a=f,c=u),f<r}}),a===1/0)return null;let l=Math.sqrt(a);return e.point?e.point.copy(Dp):e.point=Dp.clone(),e.distance=l,e.faceIndex=c,e}var Pu=parseInt("188")>=169,AE=parseInt("188")<=161,Pr=new R,Ir=new R,Lr=new R,Iu=new tt,Lu=new tt,Du=new tt,c_=new R,l_=new R,h_=new R,bc=new R;function CE(i,t,e,n,s,r,o,a){let c;if(r===Mn?c=i.intersectTriangle(n,e,t,!0,s):c=i.intersectTriangle(t,e,n,r!==kn,s),c===null)return null;let l=i.origin.distanceTo(s);return l<o||l>a?null:{distance:l,point:s.clone()}}function u_(i,t,e,n,s,r,o,a,c,l,h){Pr.fromBufferAttribute(t,r),Ir.fromBufferAttribute(t,o),Lr.fromBufferAttribute(t,a);let u=CE(i,Pr,Ir,Lr,bc,c,l,h);if(u){if(n){Iu.fromBufferAttribute(n,r),Lu.fromBufferAttribute(n,o),Du.fromBufferAttribute(n,a),u.uv=new tt;let d=Zn.getInterpolation(bc,Pr,Ir,Lr,Iu,Lu,Du,u.uv);Pu||(u.uv=d)}if(s){Iu.fromBufferAttribute(s,r),Lu.fromBufferAttribute(s,o),Du.fromBufferAttribute(s,a),u.uv1=new tt;let d=Zn.getInterpolation(bc,Pr,Ir,Lr,Iu,Lu,Du,u.uv1);Pu||(u.uv1=d),AE&&(u.uv2=u.uv1)}if(e){c_.fromBufferAttribute(e,r),l_.fromBufferAttribute(e,o),h_.fromBufferAttribute(e,a),u.normal=new R;let d=Zn.getInterpolation(bc,Pr,Ir,Lr,c_,l_,h_,u.normal);u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1),Pu||(u.normal=d)}let f={a:r,b:o,c:a,normal:new R,materialIndex:0};if(Zn.getNormal(Pr,Ir,Lr,f.normal),u.face=f,u.faceIndex=r,Pu){let d=new R;Zn.getBarycoord(bc,Pr,Ir,Lr,d),u.barycoord=d}}return u}function f_(i){return i&&i.isMaterial?i.side:i}function zo(i,t,e,n,s,r,o){let a=n*3,c=a+0,l=a+1,h=a+2,{index:u,groups:f}=i;i.index&&(c=u.getX(c),l=u.getX(l),h=u.getX(h));let{position:d,normal:p,uv:x,uv1:m}=i.attributes;if(Array.isArray(t)){let g=n*3;for(let y=0,S=f.length;y<S;y++){let{start:v,count:M,materialIndex:T}=f[y];if(g>=v&&g<v+M){let _=f_(t[T]),b=u_(e,d,p,x,m,c,l,h,_,r,o);if(b)if(b.faceIndex=n,b.face.materialIndex=T,s)s.push(b);else return b}}}else{let g=f_(t),y=u_(e,d,p,x,m,c,l,h,g,r,o);if(y)if(y.faceIndex=n,y.face.materialIndex=0,s)s.push(y);else return y}return null}function en(i,t,e,n){let s=i.a,r=i.b,o=i.c,a=t,c=t+1,l=t+2;e&&(a=e.getX(a),c=e.getX(c),l=e.getX(l)),s.x=n.getX(a),s.y=n.getY(a),s.z=n.getZ(a),r.x=n.getX(c),r.y=n.getY(c),r.z=n.getZ(c),o.x=n.getX(l),o.y=n.getY(l),o.z=n.getZ(l)}function d_(i,t,e,n,s,r,o,a){let{geometry:c,_indirectBuffer:l}=i;for(let h=n,u=n+s;h<u;h++)zo(c,t,e,h,r,o,a)}function p_(i,t,e,n,s,r,o){let{geometry:a,_indirectBuffer:c}=i,l=1/0,h=null;for(let u=n,f=n+s;u<f;u++){let d;d=zo(a,t,e,u,null,r,o),d&&d.distance<l&&(h=d,l=d.distance)}return h}function m_(i,t,e,n,s,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let h=i,u=t+i;h<u;h++){let f;if(f=h,en(o,f*3,c,l),o.needsUpdate=!0,n(o,f,s,r))return!0}return!1}function g_(i,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=i.geometry,n=e.index?e.index.array:null,s=e.attributes.position,r,o,a,c,l=0,h=i._roots;for(let f=0,d=h.length;f<d;f++)r=h[f],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),u(0,l),l+=r.byteLength;function u(f,d,p=!1){let x=f*2;if(ye(x,a)){let m=Re(f,o),g=Oe(x,a),y=1/0,S=1/0,v=1/0,M=-1/0,T=-1/0,_=-1/0;for(let b=3*m,w=3*(m+g);b<w;b++){let E=n[b],I=s.getX(E),P=s.getY(E),D=s.getZ(E);I<y&&(y=I),I>M&&(M=I),P<S&&(S=P),P>T&&(T=P),D<v&&(v=D),D>_&&(_=D)}return c[f+0]!==y||c[f+1]!==S||c[f+2]!==v||c[f+3]!==M||c[f+4]!==T||c[f+5]!==_?(c[f+0]=y,c[f+1]=S,c[f+2]=v,c[f+3]=M,c[f+4]=T,c[f+5]=_,!0):!1}else{let m=Te(f),g=Ee(f,o),y=p,S=!1,v=!1;if(t){if(!y){let E=m/8+d/32,I=g/8+d/32;S=t.has(E),v=t.has(I),y=!S&&!v}}else S=!0,v=!0;let M=y||S,T=y||v,_=!1;M&&(_=u(m,d,y));let b=!1;T&&(b=u(g,d,y));let w=_||b;if(w)for(let E=0;E<3;E++){let I=m+E,P=g+E,D=c[I],U=c[I+3],N=c[P],B=c[P+3];c[f+E]=D<N?D:N,c[f+E+3]=U>B?U:B}return w}}}function zn(i,t,e,n,s){let r,o,a,c,l,h,u=1/e.direction.x,f=1/e.direction.y,d=1/e.direction.z,p=e.origin.x,x=e.origin.y,m=e.origin.z,g=t[i],y=t[i+3],S=t[i+1],v=t[i+3+1],M=t[i+2],T=t[i+3+2];return u>=0?(r=(g-p)*u,o=(y-p)*u):(r=(y-p)*u,o=(g-p)*u),f>=0?(a=(S-x)*f,c=(v-x)*f):(a=(v-x)*f,c=(S-x)*f),r>c||a>o||((a>r||isNaN(r))&&(r=a),(c<o||isNaN(o))&&(o=c),d>=0?(l=(M-m)*d,h=(T-m)*d):(l=(T-m)*d,h=(M-m)*d),r>h||l>o)?!1:((l>r||r!==r)&&(r=l),(h<o||o!==o)&&(o=h),r<=s&&o>=n)}function y_(i,t,e,n,s,r,o,a){let{geometry:c,_indirectBuffer:l}=i;for(let h=n,u=n+s;h<u;h++){let f=l?l[h]:h;zo(c,t,e,f,r,o,a)}}function __(i,t,e,n,s,r,o){let{geometry:a,_indirectBuffer:c}=i,l=1/0,h=null;for(let u=n,f=n+s;u<f;u++){let d;d=zo(a,t,e,c?c[u]:u,null,r,o),d&&d.distance<l&&(h=d,l=d.distance)}return h}function x_(i,t,e,n,s,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let h=i,u=t+i;h<u;h++){let f;if(f=e.resolveTriangleIndex(h),en(o,f*3,c,l),o.needsUpdate=!0,n(o,f,s,r))return!0}return!1}function v_(i,t,e,n,s,r,o){ue.setBuffer(i._roots[t]),zn(0,ue.float32Array,n,r,o)&&Np(0,i,e,n,s,r,o),ue.clearBuffer()}function Np(i,t,e,n,s,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=ue,h=i*2;if(ye(h,c)){let f=Re(i,l),d=Oe(h,c);d_(t,e,n,f,d,s,r,o)}else{let f=Te(i);zn(f,a,n,r,o)&&Np(f,t,e,n,s,r,o);let d=Ee(i,l);zn(d,a,n,r,o)&&Np(d,t,e,n,s,r,o)}}var RE=["x","y","z"];function S_(i,t,e,n,s,r){ue.setBuffer(i._roots[t]);let o=null;return zn(0,ue.float32Array,n,s,r)&&(o=Up(0,i,e,n,s,r)),ue.clearBuffer(),o}function Up(i,t,e,n,s,r){let{float32Array:o,uint16Array:a,uint32Array:c}=ue,l=i*2;if(ye(l,a)){let u=Re(i,c),f=Oe(l,a);return p_(t,e,n,u,f,s,r)}else{let u=Lo(i,c),f=RE[u],p=n.direction[f]>=0,x,m;p?(x=Te(i),m=Ee(i,c)):(x=Ee(i,c),m=Te(i));let y=zn(x,o,n,s,r)?Up(x,t,e,n,s,r):null;if(y){let M=y.point[f];if(p?M<=o[m+u]:M>=o[m+u+3])return y}let v=zn(m,o,n,s,r)?Up(m,t,e,n,s,r):null;return y&&v?y.distance<=v.distance?y:v:y||v||null}}var Nu=new Ue,Vo=new Pn,Ho=new Pn,Tc=new Ht,M_=new un,Uu=new un;function b_(i,t,e,n){ue.setBuffer(i._roots[t]);let s=Fp(0,i,e,n);return ue.clearBuffer(),s}function Fp(i,t,e,n,s=null){let{float32Array:r,uint16Array:o,uint32Array:a}=ue,c=i*2;if(s===null&&(e.boundingBox||e.computeBoundingBox(),M_.set(e.boundingBox.min,e.boundingBox.max,n),s=M_),ye(c,o)){let h=t.geometry,u=h.index,f=h.attributes.position,d=e.index,p=e.attributes.position,x=Re(i,a),m=Oe(c,o);if(Tc.copy(n).invert(),e.boundsTree)return He(i,r,Uu),Uu.matrix.copy(Tc),Uu.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:y=>Uu.intersectsBox(y),intersectsTriangle:y=>{y.a.applyMatrix4(n),y.b.applyMatrix4(n),y.c.applyMatrix4(n),y.needsUpdate=!0;for(let S=x*3,v=(m+x)*3;S<v;S+=3)if(en(Ho,S,u,f),Ho.needsUpdate=!0,y.intersectsTriangle(Ho))return!0;return!1}});{let g=sr(e);for(let y=x*3,S=(m+x)*3;y<S;y+=3){en(Vo,y,u,f),Vo.a.applyMatrix4(Tc),Vo.b.applyMatrix4(Tc),Vo.c.applyMatrix4(Tc),Vo.needsUpdate=!0;for(let v=0,M=g*3;v<M;v+=3)if(en(Ho,v,d,p),Ho.needsUpdate=!0,Vo.intersectsTriangle(Ho))return!0}}}else{let h=Te(i),u=Ee(i,a);return He(h,r,Nu),!!(s.intersectsBox(Nu)&&Fp(h,t,e,n,s)||(He(u,r,Nu),s.intersectsBox(Nu)&&Fp(u,t,e,n,s)))}}var Fu=new Ht,Op=new un,Ec=new un,PE=new R,IE=new R,LE=new R,DE=new R;function T_(i,t,e,n={},s={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),Op.set(t.boundingBox.min,t.boundingBox.max,e),Op.needsUpdate=!0;let a=i.geometry,c=a.attributes.position,l=a.index,h=t.attributes.position,u=t.index,f=Kn.getPrimitive(),d=Kn.getPrimitive(),p=PE,x=IE,m=null,g=null;s&&(m=LE,g=DE);let y=1/0,S=null,v=null;return Fu.copy(e).invert(),Ec.matrix.copy(Fu),i.shapecast({boundsTraverseOrder:M=>Op.distanceToBox(M),intersectsBounds:(M,T,_)=>_<y&&_<o?(T&&(Ec.min.copy(M.min),Ec.max.copy(M.max),Ec.needsUpdate=!0),!0):!1,intersectsRange:(M,T)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:b=>Ec.distanceToBox(b),intersectsBounds:(b,w,E)=>E<y&&E<o,intersectsRange:(b,w)=>{for(let E=b,I=b+w;E<I;E++){en(d,3*E,u,h),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let P=M,D=M+T;P<D;P++){en(f,3*P,l,c),f.needsUpdate=!0;let U=f.distanceToTriangle(d,p,m);if(U<y&&(x.copy(p),g&&g.copy(m),y=U,S=P,v=E),U<r)return!0}}}});{let _=sr(t);for(let b=0,w=_;b<w;b++){en(d,3*b,u,h),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let E=M,I=M+T;E<I;E++){en(f,3*E,l,c),f.needsUpdate=!0;let P=f.distanceToTriangle(d,p,m);if(P<y&&(x.copy(p),g&&g.copy(m),y=P,S=E,v=b),P<r)return!0}}}}}),Kn.releasePrimitive(f),Kn.releasePrimitive(d),y===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=y,n.faceIndex=S,s&&(s.point?s.point.copy(g):s.point=g.clone(),s.point.applyMatrix4(Fu),x.applyMatrix4(Fu),s.distance=x.sub(s.point).length(),s.faceIndex=v),n)}function E_(i,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=i.geometry,n=e.index?e.index.array:null,s=e.attributes.position,r,o,a,c,l=0,h=i._roots;for(let f=0,d=h.length;f<d;f++)r=h[f],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),u(0,l),l+=r.byteLength;function u(f,d,p=!1){let x=f*2;if(ye(x,a)){let m=Re(f,o),g=Oe(x,a),y=1/0,S=1/0,v=1/0,M=-1/0,T=-1/0,_=-1/0;for(let b=m,w=m+g;b<w;b++){let E=3*i.resolveTriangleIndex(b);for(let I=0;I<3;I++){let P=E+I;P=n?n[P]:P;let D=s.getX(P),U=s.getY(P),N=s.getZ(P);D<y&&(y=D),D>M&&(M=D),U<S&&(S=U),U>T&&(T=U),N<v&&(v=N),N>_&&(_=N)}}return c[f+0]!==y||c[f+1]!==S||c[f+2]!==v||c[f+3]!==M||c[f+4]!==T||c[f+5]!==_?(c[f+0]=y,c[f+1]=S,c[f+2]=v,c[f+3]=M,c[f+4]=T,c[f+5]=_,!0):!1}else{let m=Te(f),g=Ee(f,o),y=p,S=!1,v=!1;if(t){if(!y){let E=m/8+d/32,I=g/8+d/32;S=t.has(E),v=t.has(I),y=!S&&!v}}else S=!0,v=!0;let M=y||S,T=y||v,_=!1;M&&(_=u(m,d,y));let b=!1;T&&(b=u(g,d,y));let w=_||b;if(w)for(let E=0;E<3;E++){let I=m+E,P=g+E,D=c[I],U=c[I+3],N=c[P],B=c[P+3];c[f+E]=D<N?D:N,c[f+E+3]=U>B?U:B}return w}}}function w_(i,t,e,n,s,r,o){ue.setBuffer(i._roots[t]),zn(0,ue.float32Array,n,r,o)&&kp(0,i,e,n,s,r,o),ue.clearBuffer()}function kp(i,t,e,n,s,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=ue,h=i*2;if(ye(h,c)){let f=Re(i,l),d=Oe(h,c);y_(t,e,n,f,d,s,r,o)}else{let f=Te(i);zn(f,a,n,r,o)&&kp(f,t,e,n,s,r,o);let d=Ee(i,l);zn(d,a,n,r,o)&&kp(d,t,e,n,s,r,o)}}var NE=["x","y","z"];function A_(i,t,e,n,s,r){ue.setBuffer(i._roots[t]);let o=null;return zn(0,ue.float32Array,n,s,r)&&(o=Bp(0,i,e,n,s,r)),ue.clearBuffer(),o}function Bp(i,t,e,n,s,r){let{float32Array:o,uint16Array:a,uint32Array:c}=ue,l=i*2;if(ye(l,a)){let u=Re(i,c),f=Oe(l,a);return __(t,e,n,u,f,s,r)}else{let u=Lo(i,c),f=NE[u],p=n.direction[f]>=0,x,m;p?(x=Te(i),m=Ee(i,c)):(x=Ee(i,c),m=Te(i));let y=zn(x,o,n,s,r)?Bp(x,t,e,n,s,r):null;if(y){let M=y.point[f];if(p?M<=o[m+u]:M>=o[m+u+3])return y}let v=zn(m,o,n,s,r)?Bp(m,t,e,n,s,r):null;return y&&v?y.distance<=v.distance?y:v:y||v||null}}var Ou=new Ue,Go=new Pn,Wo=new Pn,wc=new Ht,C_=new un,ku=new un;function R_(i,t,e,n){ue.setBuffer(i._roots[t]);let s=zp(0,i,e,n);return ue.clearBuffer(),s}function zp(i,t,e,n,s=null){let{float32Array:r,uint16Array:o,uint32Array:a}=ue,c=i*2;if(s===null&&(e.boundingBox||e.computeBoundingBox(),C_.set(e.boundingBox.min,e.boundingBox.max,n),s=C_),ye(c,o)){let h=t.geometry,u=h.index,f=h.attributes.position,d=e.index,p=e.attributes.position,x=Re(i,a),m=Oe(c,o);if(wc.copy(n).invert(),e.boundsTree)return He(i,r,ku),ku.matrix.copy(wc),ku.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:y=>ku.intersectsBox(y),intersectsTriangle:y=>{y.a.applyMatrix4(n),y.b.applyMatrix4(n),y.c.applyMatrix4(n),y.needsUpdate=!0;for(let S=x,v=m+x;S<v;S++)if(en(Wo,3*t.resolveTriangleIndex(S),u,f),Wo.needsUpdate=!0,y.intersectsTriangle(Wo))return!0;return!1}});{let g=sr(e);for(let y=x,S=m+x;y<S;y++){let v=t.resolveTriangleIndex(y);en(Go,3*v,u,f),Go.a.applyMatrix4(wc),Go.b.applyMatrix4(wc),Go.c.applyMatrix4(wc),Go.needsUpdate=!0;for(let M=0,T=g*3;M<T;M+=3)if(en(Wo,M,d,p),Wo.needsUpdate=!0,Go.intersectsTriangle(Wo))return!0}}}else{let h=Te(i),u=Ee(i,a);return He(h,r,Ou),!!(s.intersectsBox(Ou)&&zp(h,t,e,n,s)||(He(u,r,Ou),s.intersectsBox(Ou)&&zp(u,t,e,n,s)))}}var Bu=new Ht,Vp=new un,Ac=new un,UE=new R,FE=new R,OE=new R,kE=new R;function P_(i,t,e,n={},s={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),Vp.set(t.boundingBox.min,t.boundingBox.max,e),Vp.needsUpdate=!0;let a=i.geometry,c=a.attributes.position,l=a.index,h=t.attributes.position,u=t.index,f=Kn.getPrimitive(),d=Kn.getPrimitive(),p=UE,x=FE,m=null,g=null;s&&(m=OE,g=kE);let y=1/0,S=null,v=null;return Bu.copy(e).invert(),Ac.matrix.copy(Bu),i.shapecast({boundsTraverseOrder:M=>Vp.distanceToBox(M),intersectsBounds:(M,T,_)=>_<y&&_<o?(T&&(Ac.min.copy(M.min),Ac.max.copy(M.max),Ac.needsUpdate=!0),!0):!1,intersectsRange:(M,T)=>{if(t.boundsTree){let _=t.boundsTree;return _.shapecast({boundsTraverseOrder:b=>Ac.distanceToBox(b),intersectsBounds:(b,w,E)=>E<y&&E<o,intersectsRange:(b,w)=>{for(let E=b,I=b+w;E<I;E++){let P=_.resolveTriangleIndex(E);en(d,3*P,u,h),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let D=M,U=M+T;D<U;D++){let N=i.resolveTriangleIndex(D);en(f,3*N,l,c),f.needsUpdate=!0;let B=f.distanceToTriangle(d,p,m);if(B<y&&(x.copy(p),g&&g.copy(m),y=B,S=D,v=E),B<r)return!0}}}})}else{let _=sr(t);for(let b=0,w=_;b<w;b++){en(d,3*b,u,h),d.a.applyMatrix4(e),d.b.applyMatrix4(e),d.c.applyMatrix4(e),d.needsUpdate=!0;for(let E=M,I=M+T;E<I;E++){let P=i.resolveTriangleIndex(E);en(f,3*P,l,c),f.needsUpdate=!0;let D=f.distanceToTriangle(d,p,m);if(D<y&&(x.copy(p),g&&g.copy(m),y=D,S=E,v=b),D<r)return!0}}}}}),Kn.releasePrimitive(f),Kn.releasePrimitive(d),y===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=y,n.faceIndex=S,s&&(s.point?s.point.copy(g):s.point=g.clone(),s.point.applyMatrix4(Bu),x.applyMatrix4(Bu),s.distance=x.sub(s.point).length(),s.faceIndex=v),n)}function Hp(i,t,e){return i===null?null:(i.point.applyMatrix4(t.matrixWorld),i.distance=i.point.distanceTo(e.ray.origin),i.object=t,i)}var zu=new un,Vu=new Ms,I_=new R,L_=new Ht,D_=new R,Gp=["getX","getY","getZ"],Hu=class i extends Ru{static serialize(t,e={}){e={cloneBuffers:!0,...e};let n=t.geometry,s=t._roots,r=t._indirectBuffer,o=n.getIndex(),a={version:1,roots:null,index:null,indirectBuffer:null};return e.cloneBuffers?(a.roots=s.map(c=>c.slice()),a.index=o?o.array.slice():null,a.indirectBuffer=r?r.slice():null):(a.roots=s,a.index=o?o.array:null,a.indirectBuffer=r),a}static deserialize(t,e,n={}){n={setIndex:!0,indirect:!!t.indirectBuffer,...n};let{index:s,roots:r,indirectBuffer:o}=t;t.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),c(r));let a=new i(e,{...n,[_c]:!0});if(a._roots=r,a._indirectBuffer=o||null,n.setIndex){let l=e.getIndex();if(l===null){let h=new je(t.index,1,!1);e.setIndex(h)}else l.array!==s&&(l.array.set(s),l.needsUpdate=!0)}return a;function c(l){for(let h=0;h<l.length;h++){let u=l[h],f=new Uint32Array(u),d=new Uint16Array(u);for(let p=0,x=u.byteLength/32;p<x;p++){let m=8*p,g=2*m;ye(g,d)||(f[m+6]=f[m+6]/8-p)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}shiftTriangleOffsets(t){return super.shiftPrimitiveOffsets(t)}writePrimitiveBounds(t,e,n){let s=this.geometry,r=this._indirectBuffer,o=s.attributes.position,a=s.index?s.index.array:null,l=(r?r[t]:t)*3,h=l+0,u=l+1,f=l+2;a&&(h=a[h],u=a[u],f=a[f]);for(let d=0;d<3;d++){let p=o[Gp[d]](h),x=o[Gp[d]](u),m=o[Gp[d]](f),g=p;x<g&&(g=x),m<g&&(g=m);let y=p;x>y&&(y=x),m>y&&(y=m),e[n+d]=g,e[n+d+3]=y}return e}computePrimitiveBounds(t,e,n){let s=this.geometry,r=this._indirectBuffer,o=s.attributes.position,a=s.index?s.index.array:null,c=o.normalized;if(t<0||e+t-n.offset>n.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let l=o.array,h=o.offset||0,u=3;o.isInterleavedBufferAttribute&&(u=o.data.stride);let f=["getX","getY","getZ"],d=n.offset;for(let p=t,x=t+e;p<x;p++){let g=(r?r[p]:p)*3,y=(p-d)*6,S=g+0,v=g+1,M=g+2;a&&(S=a[S],v=a[v],M=a[M]),c||(S=S*u+h,v=v*u+h,M=M*u+h);for(let T=0;T<3;T++){let _,b,w;c?(_=o[f[T]](S),b=o[f[T]](v),w=o[f[T]](M)):(_=l[S+T],b=l[v+T],w=l[M+T]);let E=_;b<E&&(E=b),w<E&&(E=w);let I=_;b>I&&(I=b),w>I&&(I=w);let P=(I-E)/2,D=T*2;n[y+D+0]=E+P,n[y+D+1]=P+(Math.abs(E)+P)*Io}}return n}raycastObject3D(t,e,n=[]){let{material:s}=t;if(s===void 0)return;L_.copy(t.matrixWorld).invert(),Vu.copy(e.ray).applyMatrix4(L_),D_.setFromMatrixScale(t.matrixWorld),I_.copy(Vu.direction).multiply(D_);let r=I_.length(),o=e.near/r,a=e.far/r;if(e.firstHitOnly===!0){let c=this.raycastFirst(Vu,s,o,a);c=Hp(c,t,e),c&&n.push(c)}else{let c=this.raycast(Vu,s,o,a);for(let l=0,h=c.length;l<h;l++){let u=Hp(c[l],t,e);u&&n.push(u)}}return n}refit(t=null){return(this.indirect?E_:g_)(this,t)}raycast(t,e=Oi,n=0,s=1/0){let r=this._roots,o=[],a=this.indirect?w_:v_;for(let c=0,l=r.length;c<l;c++)a(this,c,e,t,o,n,s);return o}raycastFirst(t,e=Oi,n=0,s=1/0){let r=this._roots,o=null,a=this.indirect?A_:S_;for(let c=0,l=r.length;c<l;c++){let h=a(this,c,e,t,n,s);h!=null&&(o==null||h.distance<o.distance)&&(o=h)}return o}intersectsGeometry(t,e){let n=!1,s=this._roots,r=this.indirect?R_:b_;for(let o=0,a=s.length;o<a&&(n=r(this,o,t,e),!n);o++);return n}shapecast(t){let e=Kn.getPrimitive(),n=super.shapecast({...t,intersectsPrimitive:t.intersectsTriangle,scratchPrimitive:e,iterate:this.indirect?x_:m_});return Kn.releasePrimitive(e),n}bvhcast(t,e,n){let{intersectsRanges:s,intersectsTriangles:r}=n,o=Kn.getPrimitive(),a=this.geometry.index,c=this.geometry.attributes.position,l=Kn.getPrimitive(),h=t.geometry.index,u=t.geometry.attributes.position;if(r){if(!(t instanceof i))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let f=(d,p,x,m,g,y,S,v)=>{for(let M=x,T=x+m;M<T;M++){let _=t.resolveTriangleIndex(M);en(l,_*3,h,u),l.a.applyMatrix4(e),l.b.applyMatrix4(e),l.c.applyMatrix4(e),l.needsUpdate=!0;for(let b=d,w=d+p;b<w;b++){let E=this.resolveTriangleIndex(b);if(en(o,E*3,a,c),o.needsUpdate=!0,r(o,l,E,_,g,y,S,v))return!0}}return!1};if(s){let d=s;s=function(p,x,m,g,y,S,v,M){return d(p,x,m,g,y,S,v,M)?!0:f(p,x,m,g,y,S,v,M)}}else s=f}return super.bvhcast(t,e,{intersectsRanges:s})}intersectsBox(t,e){return zu.set(t.min,t.max,e),zu.needsUpdate=!0,this.shapecast({intersectsBounds:n=>zu.intersectsBox(n),intersectsTriangle:n=>zu.intersectsTriangle(n)})}intersectsSphere(t){return this.shapecast({intersectsBounds:e=>t.intersectsBox(e),intersectsTriangle:e=>e.intersectsSphere(t)})}closestPointToGeometry(t,e,n={},s={},r=0,o=1/0){return(this.indirect?P_:T_)(this,t,e,n,s,r,o)}closestPointToPoint(t,e={},n=0,s=1/0){return a_(this,t,e,n,s)}};function U_(i){let t=new DataView(i),e=t.getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,e))),s=4+e;s+=(4-s%4)%4;let r={};for(let o of n.groups){let a=new Int16Array(i,s,o.v*3);s+=o.v*6,s+=(4-s%4)%4;let c=new Int8Array(i,s,o.v*4);s+=o.v*4;let l=new Uint8Array(i,s,o.v*4);s+=o.v*4;let h=o.v>65535?new Uint32Array(i,s,o.i):new Uint16Array(i,s,o.i);s+=o.i*(o.v>65535?4:2),s+=(4-s%4)%4;let u=new Float32Array(o.v*3);for(let d=0;d<u.length;d++)u[d]=a[d]*o.scale+o.origin[d%3];let f=new sn;f.setAttribute("position",new je(u,3)),f.setAttribute("normal",new je(c,4,!0)),f.setAttribute("aMat",new je(l,4,!1)),f.setIndex(new je(h,1)),r[o.name]=f}return n.route=Wy(n.path),{meta:n,geos:r}}var Wp=new Ms,N_=new Zn,Gu=class{constructor(t){this.geo=t,this.bvh=new Hu(t,{indirect:!0,maxLeafSize:8}),this.ix=t.index.array,this.pos=t.attributes.position,this.mat=t.attributes.aMat.array,this.h={point:new R,normal:new R,distance:0,mat:0},this.c={point:new R,normal:new R,distance:0,mat:0},this.tmp={}}info(t,e,n){N_.setFromAttributeAndIndices(this.pos,this.ix[e*3],this.ix[e*3+1],this.ix[e*3+2]),N_.getNormal(t.normal),n&&t.normal.dot(n)>0&&t.normal.negate(),t.mat=this.mat[this.ix[e*3]*4]}ray(t,e,n){Wp.origin.copy(t),Wp.direction.copy(e);let s=this.bvh.raycastFirst(Wp,kn,0,n);return s?(this.h.point.copy(s.point),this.h.distance=s.distance,this.info(this.h,s.faceIndex,e),this.h):null}closest(t,e){let n=this.bvh.closestPointToPoint(t,this.tmp,0,e);return!n||n.distance>e?null:(this.c.point.copy(n.point),this.c.distance=n.distance,this.info(this.c,n.faceIndex),this.c)}};var Xp=["engine","rumble","wind","train","scrape"],F_=["launch","ignite","boom","crash","bump1","bump2","bump3","land","splash","whoosh","lighter","exhale","toss","cloth","sip","clap","guitar","thud","click","boostgo","load","lasso","shutter","ohh"],Wu=class{constructor(){this.buf={},this.loops={},this.vol=.8,this.ctx=null,this.raw={},this.live=new Set}preload(){return Promise.all([...Xp,...F_].map(async t=>{try{this.raw[t]=await(await fetch(`assets/sfx/${t}.mp3`)).arrayBuffer(),this.ctx&&await this.decode(t)}catch{}}))}async decode(t){if(this.buf[t]||!this.raw[t])return;let e=this.raw[t];this.raw[t]=null;try{this.buf[t]=await this.ctx.decodeAudioData(e),Xp.includes(t)&&this.startLoop(t)}catch{}}unlock(){if(this.ctx){this.ctx.state!=="running"&&this.ctx.resume();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.ctx=new t({latencyHint:"interactive"});this.master=e.createGain(),this.master.gain.value=this.vol;let n=e.createDynamicsCompressor();n.threshold.value=-14,n.ratio.value=5,n.attack.value=.003,n.release.value=.18,this.master.connect(n).connect(e.destination);let s=Math.round(e.sampleRate*1.3),r=e.createBuffer(2,s,e.sampleRate);for(let o=0;o<2;o++){let a=r.getChannelData(o),c=0;for(let l=0;l<s;l++){let h=l/s;c+=(Math.random()*2-1-c)*(.55-.4*h),a[l]=c*Math.pow(1-h,3.2)*(l<300?l/300:1)}}this.verb=e.createConvolver(),this.verb.buffer=r,this.wet=e.createGain(),this.wet.gain.value=0,this.bus=e.createGain(),this.bus.connect(this.master),this.bus.connect(this.verb),this.verb.connect(this.wet).connect(this.master);for(let o of[...Xp,...F_])this.decode(o)}startLoop(t){let e=this.ctx,n=e.createBufferSource(),s=e.createGain(),r=e.createBiquadFilter();n.buffer=this.buf[t],n.loop=!0,n.loopStart=.1,n.loopEnd=.1+this.len[t],r.type="lowpass",r.frequency.value=18e3,s.gain.value=0,n.connect(r).connect(s).connect(this.bus),n.start(0,.1+Math.random()),this.loops[t]={s:n,g:s,f:r}}len={engine:6,rumble:5,wind:8,train:6,scrape:1.9};loop(t,e,n=1,s=18e3,r=.04){let o=this.loops[t];if(!o)return;let a=this.ctx.currentTime;o.g.gain.setTargetAtTime(e,a,r),o.s.playbackRate.setTargetAtTime(n,a,.08),o.f.frequency.setTargetAtTime(s,a,.06)}play(t,e=1,n=1,s=0,r){let o=this.buf[t];if(!o||this.ctx.state!=="running")return;let a=this.ctx,c=a.createBufferSource(),l=a.createGain();c.buffer=o,c.playbackRate.value=n,l.gain.value=e;let h=c.connect(l);if(s&&a.createStereoPanner){let f=a.createStereoPanner();f.pan.value=Math.max(-.8,Math.min(.8,s)),h=h.connect(f)}h.connect(t==="click"?this.master:this.bus),c.start(0,t==="whoosh"?.13:0);let u={s:c,g:l,tag:r};this.live.add(u),c.onended=()=>this.live.delete(u)}cut(t){for(let e of this.live)e.tag===t&&(e.g.gain.setTargetAtTime(0,this.ctx.currentTime,.05),e.s.stop(this.ctx.currentTime+.3))}volume(t){this.vol=t,this.ctx&&this.master.gain.setTargetAtTime(t*t*1.3,this.ctx.currentTime,.03)}room(t){this.ctx&&this.wet.gain.setTargetAtTime(t,this.ctx.currentTime,.15)}hush(){for(let t in this.loops)this.loop(t,0,1,18e3,.08)}suspend(t){this.ctx&&(t?this.ctx.suspend():this.ctx.resume())}};var Xo=(i,t,e)=>Math.max(t,Math.min(e,i)),qp={KeyW:0,ArrowUp:0,KeyD:1,ArrowRight:1,KeyS:2,ArrowDown:2,KeyA:3,ArrowLeft:3},Xu=class{constructor(t,e){this.k=new Set,this.on=e,this.canvas=t,this.touch=matchMedia("(pointer: coarse)").matches,this.plane=!0,this.active=!1,this.look={x:0,y:0,idle:9},this.ring=this.still=!1,this.mute=new Set,addEventListener("keydown",n=>{if(!(n.target.tagName==="INPUT"||n.ctrlKey||n.metaKey||n.altKey)&&(this.active&&["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(n.code)&&n.preventDefault(),!n.repeat)){if(this.k.add(n.code),this.ring&&n.code in qp){this.mute.add(n.code),e.pick?.(qp[n.code]);return}this.touch&&(this.touch=!1,e.device?.()),e.key?.(n.code,n)}}),addEventListener("keyup",n=>{this.k.delete(n.code),this.mute.delete(n.code),n.code==="KeyE"&&e.up?.()}),addEventListener("blur",()=>this.clear()),addEventListener("contextmenu",n=>{this.active&&n.preventDefault()}),addEventListener("pointermove",n=>{if(n.pointerType!=="mouse"||!this.active||this.touch)return;let s=this.look;s.x=Xo(s.x+Xo(n.movementX,-60,60)*.0016,-.6,.6),s.y=Xo(s.y-Xo(n.movementY,-60,60)*.0012,-.35,.35),s.idle=0}),this.pad={x:0,y:0,go:!1},this.initTouch()}release(){this.clear()}clear(){this.k.clear(),this.mute.clear(),this.ring=this.still=!1,Object.assign(this.pad,{x:0,y:0,go:!1}),Object.assign(this.look,{x:0,y:0}),document.getElementById("tGo").classList.remove("on")}initTouch(){let t=document.getElementById("touch"),e=document.getElementById("stick"),n=e.firstElementChild,s=document.getElementById("tGo"),r=54,o=null,a=null,c=u=>Math.abs(u)<.16?0:Math.sign(u)*Math.pow((Math.abs(u)-.16)/.84,1.3),l=u=>{let f=e.getBoundingClientRect(),d=u.clientX-(f.left+f.right)/2,p=u.clientY-(f.top+f.bottom)/2,x=Math.hypot(d,p),m=Math.min(1,x/r)/(x||1);d*=m,p*=m,n.style.transform=`translate(${d*r}px,${p*r}px)`,this.pad.x=c(d),this.pad.y=c(p)};t.addEventListener("pointerdown",u=>{if(u.pointerType==="mouse"){this.touch=!1,this.on.device?.();return}this.touch||(this.touch=!0,this.on.device?.()),u.preventDefault(),this.on.tap?.();try{t.setPointerCapture(u.pointerId)}catch{}u.clientX>innerWidth*.55?(a=u.pointerId,this.pad.go=!0,s.classList.add("on")):o===null&&(o=u.pointerId,e.classList.add("on"),l(u))}),t.addEventListener("pointermove",u=>{u.pointerId===o&&l(u)});let h=u=>{u.pointerId===o&&(o=null,this.pad.x=this.pad.y=0,e.classList.remove("on"),n.style.transform=""),u.pointerId===a&&(a=null,this.pad.go=!1,s.classList.remove("on"))};t.addEventListener("pointerup",h),t.addEventListener("pointercancel",h),t.addEventListener("lostpointercapture",h)}read(){let t=this.k,e=this.pad,n=(...c)=>c.some(l=>t.has(l)&&!this.mute.has(l)&&!(this.still&&l in qp))?1:0,s=n("ArrowRight","KeyD")-n("ArrowLeft","KeyA")+e.x,r=n("ArrowDown","KeyS")-n("ArrowUp","KeyW")+e.y,o=!!n("Space")||e.go,a=navigator.getGamepads?.()[0];if(a){let c=h=>Math.abs(h)<.16?0:Math.sign(h)*Math.pow((Math.abs(h)-.16)/.84,1.3);if(this.gE){let[h,u]=a.axes,f=[12,15,13,14].findIndex(d=>a.buttons[d]?.pressed);f>=0?this.on.pick?.(f):Math.hypot(h,u)>.5&&this.on.pick?.(Math.abs(h)>Math.abs(u)?h>0?1:3:u>0?2:0)}else s+=c(a.axes[0]),r+=c(a.axes[1]);o||=a.buttons[7]?.value>.2||a.buttons[0]?.pressed;for(let[h,u]of[[9,"Escape"],[8,"KeyR"]]){let f=a.buttons[h]?.pressed;f&&!this["g"+h]&&this.on.key?.(u),this["g"+h]=f}let l=!!a.buttons[3]?.pressed;l!==!!this.gE&&(this.gE=l,l?this.on.key?.("KeyE"):this.on.up?.())}return{x:Xo(s,-1,1),y:Xo(this.plane?r:-r,-1,1),go:o}}};var O_="one-way-trip.v1",k_=()=>({scrap:0,best:{},skins:["standard"],emotes:["smoke","selfie"],skin:"standard",emote:"smoke",emotes4:null,explosion:"default",explosions:["default"],name:"",v:2,open:0,set:{vol:80,plane:!0,shake:!0,guide:!0,sharp:!1},runs:0}),Ps=(()=>{let i=k_();try{let n=JSON.parse(localStorage.getItem(O_));n&&typeof n=="object"&&(i={...i,...n,set:{...i.set,...n.set}},n.v!==2&&(i.open=Object.keys(n.best||{}).length,i.best={},i.v=2))}catch{}Array.isArray(i.skins)||(i.skins=["standard"]),Array.isArray(i.emotes)||(i.emotes=[]),Number.isFinite(i.scrap)||(i.scrap=0),(typeof i.best!="object"||!i.best)&&(i.best={}),Array.isArray(i.explosions)||(i.explosions=["default"]);let t=(n,s,r)=>[...new Set([...r,...n.map(o=>Co[o]||o)])].filter(o=>s.some(a=>a.id===o));i.skins=t(i.skins,Ks,["standard"]),i.emotes=t(i.emotes,js,["smoke","selfie"]),i.skin=Co[i.skin]||i.skin,i.emote=Co[i.emote]||i.emote,i.emotes.includes(i.emote)||(i.emote="smoke");let e=Array.isArray(i.emotes4)?i.emotes4:[...new Set([i.emote,...i.emotes])];return i.emotes4=[0,1,2,3].map(n=>i.emotes.includes(e[n])&&e.indexOf(e[n])===n?e[n]:null),i.emotes4.some(Boolean)||(i.emotes4[0]="smoke"),{d:i,write(){try{localStorage.setItem(O_,JSON.stringify(i))}catch{}},wipe(){let n=i.set;for(let s in i)delete i[s];Object.assign(i,k_(),{set:n}),this.write()}}})();var Yp=class{constructor(){this.encoder=new TextEncoder,this._pieces=[],this._parts=[]}append_buffer(t){this.flush(),this._parts.push(t)}append(t){this._pieces.push(t)}flush(){if(this._pieces.length>0){let t=new Uint8Array(this._pieces);this._parts.push(t),this._pieces=[]}}toArrayBuffer(){let t=[];for(let e of this._parts)t.push(e);return BE(t).buffer}};function BE(i){let t=0;for(let s of i)t+=s.byteLength;let e=new Uint8Array(t),n=0;for(let s of i){let r=new Uint8Array(s.buffer,s.byteOffset,s.byteLength);e.set(r,n),n+=s.byteLength}return e}function Jp(i){return new $p(i).unpack()}function Kp(i){let t=new Zp,e=t.pack(i);return e instanceof Promise?e.then(()=>t.getBuffer()):t.getBuffer()}var $p=class{constructor(t){this.index=0,this.dataBuffer=t,this.dataView=new Uint8Array(this.dataBuffer),this.length=this.dataBuffer.byteLength}unpack(){let t=this.unpack_uint8();if(t<128)return t;if((t^224)<32)return(t^224)-32;let e;if((e=t^160)<=15)return this.unpack_raw(e);if((e=t^176)<=15)return this.unpack_string(e);if((e=t^144)<=15)return this.unpack_array(e);if((e=t^128)<=15)return this.unpack_map(e);switch(t){case 192:return null;case 193:return;case 194:return!1;case 195:return!0;case 202:return this.unpack_float();case 203:return this.unpack_double();case 204:return this.unpack_uint8();case 205:return this.unpack_uint16();case 206:return this.unpack_uint32();case 207:return this.unpack_uint64();case 208:return this.unpack_int8();case 209:return this.unpack_int16();case 210:return this.unpack_int32();case 211:return this.unpack_int64();case 212:return;case 213:return;case 214:return;case 215:return;case 216:return e=this.unpack_uint16(),this.unpack_string(e);case 217:return e=this.unpack_uint32(),this.unpack_string(e);case 218:return e=this.unpack_uint16(),this.unpack_raw(e);case 219:return e=this.unpack_uint32(),this.unpack_raw(e);case 220:return e=this.unpack_uint16(),this.unpack_array(e);case 221:return e=this.unpack_uint32(),this.unpack_array(e);case 222:return e=this.unpack_uint16(),this.unpack_map(e);case 223:return e=this.unpack_uint32(),this.unpack_map(e)}}unpack_uint8(){let t=this.dataView[this.index]&255;return this.index++,t}unpack_uint16(){let t=this.read(2),e=(t[0]&255)*256+(t[1]&255);return this.index+=2,e}unpack_uint32(){let t=this.read(4),e=((t[0]*256+t[1])*256+t[2])*256+t[3];return this.index+=4,e}unpack_uint64(){let t=this.read(8),e=((((((t[0]*256+t[1])*256+t[2])*256+t[3])*256+t[4])*256+t[5])*256+t[6])*256+t[7];return this.index+=8,e}unpack_int8(){let t=this.unpack_uint8();return t<128?t:t-256}unpack_int16(){let t=this.unpack_uint16();return t<32768?t:t-65536}unpack_int32(){let t=this.unpack_uint32();return t<2**31?t:t-2**32}unpack_int64(){let t=this.unpack_uint64();return t<2**63?t:t-2**64}unpack_raw(t){if(this.length<this.index+t)throw new Error(`BinaryPackFailure: index is out of range ${this.index} ${t} ${this.length}`);let e=this.dataBuffer.slice(this.index,this.index+t);return this.index+=t,e}unpack_string(t){let e=this.read(t),n=0,s="",r,o;for(;n<t;)r=e[n],r<160?(o=r,n++):(r^192)<32?(o=(r&31)<<6|e[n+1]&63,n+=2):(r^224)<16?(o=(r&15)<<12|(e[n+1]&63)<<6|e[n+2]&63,n+=3):(o=(r&7)<<18|(e[n+1]&63)<<12|(e[n+2]&63)<<6|e[n+3]&63,n+=4),s+=String.fromCodePoint(o);return this.index+=t,s}unpack_array(t){let e=new Array(t);for(let n=0;n<t;n++)e[n]=this.unpack();return e}unpack_map(t){let e={};for(let n=0;n<t;n++){let s=this.unpack();e[s]=this.unpack()}return e}unpack_float(){let t=this.unpack_uint32(),e=t>>31,n=(t>>23&255)-127,s=t&8388607|8388608;return(e===0?1:-1)*s*2**(n-23)}unpack_double(){let t=this.unpack_uint32(),e=this.unpack_uint32(),n=t>>31,s=(t>>20&2047)-1023,o=(t&1048575|1048576)*2**(s-20)+e*2**(s-52);return(n===0?1:-1)*o}read(t){let e=this.index;if(e+t<=this.length)return this.dataView.subarray(e,e+t);throw new Error("BinaryPackFailure: read index out of range")}},Zp=class{getBuffer(){return this._bufferBuilder.toArrayBuffer()}pack(t){if(typeof t=="string")this.pack_string(t);else if(typeof t=="number")Math.floor(t)===t?this.pack_integer(t):this.pack_double(t);else if(typeof t=="boolean")t===!0?this._bufferBuilder.append(195):t===!1&&this._bufferBuilder.append(194);else if(t===void 0)this._bufferBuilder.append(192);else if(typeof t=="object")if(t===null)this._bufferBuilder.append(192);else{let e=t.constructor;if(t instanceof Array){let n=this.pack_array(t);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else if(t instanceof ArrayBuffer)this.pack_bin(new Uint8Array(t));else if("BYTES_PER_ELEMENT"in t){let n=t;this.pack_bin(new Uint8Array(n.buffer,n.byteOffset,n.byteLength))}else if(t instanceof Date)this.pack_string(t.toString());else{if(t instanceof Blob)return t.arrayBuffer().then(n=>{this.pack_bin(new Uint8Array(n)),this._bufferBuilder.flush()});if(e==Object||e.toString().startsWith("class")){let n=this.pack_object(t);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else throw new Error(`Type "${e.toString()}" not yet supported`)}}else throw new Error(`Type "${typeof t}" not yet supported`);this._bufferBuilder.flush()}pack_bin(t){let e=t.length;if(e<=15)this.pack_uint8(160+e);else if(e<=65535)this._bufferBuilder.append(218),this.pack_uint16(e);else if(e<=4294967295)this._bufferBuilder.append(219),this.pack_uint32(e);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(t)}pack_string(t){let e=this._textEncoder.encode(t),n=e.length;if(n<=15)this.pack_uint8(176+n);else if(n<=65535)this._bufferBuilder.append(216),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(217),this.pack_uint32(n);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(e)}pack_array(t){let e=t.length;if(e<=15)this.pack_uint8(144+e);else if(e<=65535)this._bufferBuilder.append(220),this.pack_uint16(e);else if(e<=4294967295)this._bufferBuilder.append(221),this.pack_uint32(e);else throw new Error("Invalid length");let n=s=>{if(s<e){let r=this.pack(t[s]);return r instanceof Promise?r.then(()=>n(s+1)):n(s+1)}};return n(0)}pack_integer(t){if(t>=-32&&t<=127)this._bufferBuilder.append(t&255);else if(t>=0&&t<=255)this._bufferBuilder.append(204),this.pack_uint8(t);else if(t>=-128&&t<=127)this._bufferBuilder.append(208),this.pack_int8(t);else if(t>=0&&t<=65535)this._bufferBuilder.append(205),this.pack_uint16(t);else if(t>=-32768&&t<=32767)this._bufferBuilder.append(209),this.pack_int16(t);else if(t>=0&&t<=4294967295)this._bufferBuilder.append(206),this.pack_uint32(t);else if(t>=-2147483648&&t<=2147483647)this._bufferBuilder.append(210),this.pack_int32(t);else if(t>=-9223372036854776e3&&t<=9223372036854776e3)this._bufferBuilder.append(211),this.pack_int64(t);else if(t>=0&&t<=18446744073709552e3)this._bufferBuilder.append(207),this.pack_uint64(t);else throw new Error("Invalid integer")}pack_double(t){let e=0;t<0&&(e=1,t=-t);let n=Math.floor(Math.log(t)/Math.LN2),s=t/2**n-1,r=Math.floor(s*2**52),o=2**32,a=e<<31|n+1023<<20|r/o&1048575,c=r%o;this._bufferBuilder.append(203),this.pack_int32(a),this.pack_int32(c)}pack_object(t){let e=Object.keys(t),n=e.length;if(n<=15)this.pack_uint8(128+n);else if(n<=65535)this._bufferBuilder.append(222),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(223),this.pack_uint32(n);else throw new Error("Invalid length");let s=r=>{if(r<e.length){let o=e[r];if(t.hasOwnProperty(o)){this.pack(o);let a=this.pack(t[o]);if(a instanceof Promise)return a.then(()=>s(r+1))}return s(r+1)}};return s(0)}pack_uint8(t){this._bufferBuilder.append(t)}pack_uint16(t){this._bufferBuilder.append(t>>8),this._bufferBuilder.append(t&255)}pack_uint32(t){let e=t&4294967295;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255)}pack_uint64(t){let e=t/4294967296,n=t%2**32;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}pack_int8(t){this._bufferBuilder.append(t&255)}pack_int16(t){this._bufferBuilder.append((t&65280)>>8),this._bufferBuilder.append(t&255)}pack_int32(t){this._bufferBuilder.append(t>>>24&255),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255)}pack_int64(t){let e=Math.floor(t/4294967296),n=t%2**32;this._bufferBuilder.append((e&4278190080)>>>24),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}constructor(){this._bufferBuilder=new Yp,this._textEncoder=new TextEncoder}};var z_=!0,V_=!0;function qo(i,t,e){let n=i.match(t);return n&&n.length>=e&&parseFloat(n[e],10)}function hs(i,t,e){if(!i.RTCPeerConnection)return;if(!Object.getOwnPropertyDescriptor(EventTarget.prototype,"addEventListener").writable){Cc("Unable to polyfill events");return}let s=i.RTCPeerConnection.prototype,r=s.addEventListener;s.addEventListener=function(a,c){if(a!==t)return r.apply(this,arguments);let l=h=>{let u=e(h);u&&(c.handleEvent?c.handleEvent(u):c(u))};return this._eventMap=this._eventMap||{},this._eventMap[t]||(this._eventMap[t]=new Map),this._eventMap[t].set(c,l),r.apply(this,[a,l])};let o=s.removeEventListener;s.removeEventListener=function(a,c){if(a!==t||!this._eventMap||!this._eventMap[t])return o.apply(this,arguments);if(!this._eventMap[t].has(c))return o.apply(this,arguments);let l=this._eventMap[t].get(c);return this._eventMap[t].delete(c),this._eventMap[t].size===0&&delete this._eventMap[t],Object.keys(this._eventMap).length===0&&delete this._eventMap,o.apply(this,[a,l])},Object.defineProperty(s,"on"+t,{get(){return this["_on"+t]},set(a){this["_on"+t]&&(this.removeEventListener(t,this["_on"+t]),delete this["_on"+t]),a&&this.addEventListener(t,this["_on"+t]=a)},enumerable:!0,configurable:!0})}function H_(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(z_=i,i?"adapter.js logging disabled":"adapter.js logging enabled")}function G_(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(V_=!i,"adapter.js deprecation warnings "+(i?"disabled":"enabled"))}function Cc(){if(typeof window=="object"){if(z_)return;typeof console<"u"&&typeof console.log=="function"&&console.log.apply(console,arguments)}}function Yo(i,t){V_&&console.warn(i+" is deprecated, please use "+t+" instead.")}function W_(i){let t={browser:null,version:null};if(typeof i>"u"||!i.navigator||!i.navigator.userAgent)return t.browser="Not a browser.",t;let{navigator:e}=i;if(e.userAgentData&&e.userAgentData.brands){let n=e.userAgentData.brands.find(s=>s.brand==="Chromium");if(n){let s=parseInt(n.version,10);if(s>=90)return{browser:"chrome",version:s}}}if(e.mozGetUserMedia)t.browser="firefox",t.version=parseInt(qo(e.userAgent,/Firefox\/(\d+)\./,1));else if(e.webkitGetUserMedia||i.isSecureContext===!1&&i.webkitRTCPeerConnection)t.browser="chrome",t.version=parseInt(qo(e.userAgent,/Chrom(e|ium)\/(\d+)\./,2))||null;else if(i.RTCPeerConnection&&e.userAgent.match(/AppleWebKit\/(\d+)\./))t.browser="safari",t.version=parseInt(qo(e.userAgent,/AppleWebKit\/(\d+)\./,1)),t.supportsUnifiedPlan=i.RTCRtpTransceiver&&"currentDirection"in i.RTCRtpTransceiver.prototype,t._safariVersion=qo(e.userAgent,/Version\/(\d+(\.?\d+))/,1);else return t.browser="Not a supported browser.",t;return t}function B_(i){return Object.prototype.toString.call(i)==="[object Object]"}function Qp(i){return B_(i)?Object.keys(i).reduce(function(t,e){let n=B_(i[e]),s=n?Qp(i[e]):i[e],r=n&&!Object.keys(s).length;return s===void 0||r?t:Object.assign(t,{[e]:s})},{}):i}function jp(i,t,e){!t||e.has(t.id)||(e.set(t.id,t),Object.keys(t).forEach(n=>{n.endsWith("Id")?jp(i,i.get(t[n]),e):n.endsWith("Ids")&&t[n].forEach(s=>{jp(i,i.get(s),e)})}))}function tm(i,t,e){let n=e?"outbound-rtp":"inbound-rtp",s=new Map;if(t===null)return s;let r=[];return i.forEach(o=>{o.type==="track"&&o.trackIdentifier===t.id&&r.push(o)}),r.forEach(o=>{i.forEach(a=>{a.type===n&&a.trackId===o.id&&jp(i,a,s)})}),s}var $u={};Kc($u,{fixNegotiationNeeded:()=>om,shimAddTrackRemoveTrack:()=>rm,shimAddTrackRemoveTrackWithNative:()=>q_,shimGetSendersWithDtmf:()=>im,shimGetUserMedia:()=>qu,shimMediaStream:()=>em,shimOnTrack:()=>nm,shimPeerConnection:()=>Yu,shimSenderReceiverGetStats:()=>sm});var X_=Cc;function qu(i,t){if(t.version>=64)return;let e=i&&i.navigator;if(!e.mediaDevices)return;let n=function(a){if(typeof a!="object"||a.mandatory||a.optional)return a;let c={};return Object.keys(a).forEach(l=>{if(l==="require"||l==="advanced"||l==="mediaSource")return;let h=typeof a[l]=="object"?a[l]:{ideal:a[l]};h.exact!==void 0&&typeof h.exact=="number"&&(h.min=h.max=h.exact);let u=function(f,d){return f?f+d.charAt(0).toUpperCase()+d.slice(1):d==="deviceId"?"sourceId":d};if(h.ideal!==void 0){c.optional=c.optional||[];let f={};typeof h.ideal=="number"?(f[u("min",l)]=h.ideal,c.optional.push(f),f={},f[u("max",l)]=h.ideal,c.optional.push(f)):(f[u("",l)]=h.ideal,c.optional.push(f))}h.exact!==void 0&&typeof h.exact!="number"?(c.mandatory=c.mandatory||{},c.mandatory[u("",l)]=h.exact):["min","max"].forEach(f=>{h[f]!==void 0&&(c.mandatory=c.mandatory||{},c.mandatory[u(f,l)]=h[f])})}),a.advanced&&(c.optional=(c.optional||[]).concat(a.advanced)),c},s=function(a,c){if(t.version>=61)return c(a);if(a=JSON.parse(JSON.stringify(a)),a&&typeof a.audio=="object"){let l=function(h,u,f){u in h&&!(f in h)&&(h[f]=h[u],delete h[u])};a=JSON.parse(JSON.stringify(a)),l(a.audio,"autoGainControl","googAutoGainControl"),l(a.audio,"noiseSuppression","googNoiseSuppression"),a.audio=n(a.audio)}if(a&&typeof a.video=="object"){let l=a.video.facingMode;l=l&&(typeof l=="object"?l:{ideal:l});let h=t.version<66;if(l&&(l.exact==="user"||l.exact==="environment"||l.ideal==="user"||l.ideal==="environment")&&!(e.mediaDevices.getSupportedConstraints&&e.mediaDevices.getSupportedConstraints().facingMode&&!h)){delete a.video.facingMode;let u;if(l.exact==="environment"||l.ideal==="environment"?u=["back","rear"]:(l.exact==="user"||l.ideal==="user")&&(u=["front"]),u)return e.mediaDevices.enumerateDevices().then(f=>{f=f.filter(p=>p.kind==="videoinput");let d=f.find(p=>u.some(x=>p.label.toLowerCase().includes(x)));return!d&&f.length&&u.includes("back")&&(d=f[f.length-1]),d&&(a.video.deviceId=l.exact?{exact:d.deviceId}:{ideal:d.deviceId}),a.video=n(a.video),X_("chrome: "+JSON.stringify(a)),c(a)})}a.video=n(a.video)}return X_("chrome: "+JSON.stringify(a)),c(a)},r=function(a){return t.version>=64?a:{name:{PermissionDeniedError:"NotAllowedError",PermissionDismissedError:"NotAllowedError",InvalidStateError:"NotAllowedError",DevicesNotFoundError:"NotFoundError",ConstraintNotSatisfiedError:"OverconstrainedError",TrackStartError:"NotReadableError",MediaDeviceFailedDueToShutdown:"NotAllowedError",MediaDeviceKillSwitchOn:"NotAllowedError",TabCaptureError:"AbortError",ScreenCaptureError:"AbortError",DeviceCaptureError:"AbortError"}[a.name]||a.name,message:a.message,constraint:a.constraint||a.constraintName,toString(){return this.name+(this.message&&": ")+this.message}}},o=function(a,c,l){s(a,h=>{e.webkitGetUserMedia(h,c,u=>{l&&l(r(u))})})};if(e.getUserMedia=o.bind(e),e.mediaDevices.getUserMedia){let a=e.mediaDevices.getUserMedia.bind(e.mediaDevices);e.mediaDevices.getUserMedia=function(c){return s(c,l=>a(l).then(h=>{if(l.audio&&!h.getAudioTracks().length||l.video&&!h.getVideoTracks().length)throw h.getTracks().forEach(u=>{u.stop()}),new DOMException("","NotFoundError");return h},h=>Promise.reject(r(h))))}}}function em(i){i.MediaStream=i.MediaStream||i.webkitMediaStream}function nm(i,t){if(!(t.version>102))if(typeof i=="object"&&i.RTCPeerConnection&&!("ontrack"in i.RTCPeerConnection.prototype)){Object.defineProperty(i.RTCPeerConnection.prototype,"ontrack",{get(){return this._ontrack},set(n){this._ontrack&&this.removeEventListener("track",this._ontrack),this.addEventListener("track",this._ontrack=n)},enumerable:!0,configurable:!0});let e=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){return this._ontrackpoly||(this._ontrackpoly=s=>{s.stream.addEventListener("addtrack",r=>{let o;i.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.track.id):o={track:r.track};let a=new Event("track");a.track=r.track,a.receiver=o,a.transceiver={receiver:o},a.streams=[s.stream],this.dispatchEvent(a)}),s.stream.getTracks().forEach(r=>{let o;i.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.id):o={track:r};let a=new Event("track");a.track=r,a.receiver=o,a.transceiver={receiver:o},a.streams=[s.stream],this.dispatchEvent(a)})},this.addEventListener("addstream",this._ontrackpoly)),e.apply(this,arguments)}}else hs(i,"track",e=>(e.transceiver||Object.defineProperty(e,"transceiver",{value:{receiver:e.receiver}}),e))}function im(i){if(typeof i=="object"&&i.RTCPeerConnection&&!("getSenders"in i.RTCPeerConnection.prototype)&&"createDTMFSender"in i.RTCPeerConnection.prototype){let t=function(s,r){return{track:r,get dtmf(){return this._dtmf===void 0&&(r.kind==="audio"?this._dtmf=s.createDTMFSender(r):this._dtmf=null),this._dtmf},_pc:s}};if(!i.RTCPeerConnection.prototype.getSenders){i.RTCPeerConnection.prototype.getSenders=function(){return this._senders=this._senders||[],this._senders.slice()};let s=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(a,c){let l=s.apply(this,arguments);return l||(l=t(this,a),this._senders.push(l)),l};let r=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(a){r.apply(this,arguments);let c=this._senders.indexOf(a);c!==-1&&this._senders.splice(c,1)}}let e=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(r){this._senders=this._senders||[],e.apply(this,[r]),r.getTracks().forEach(o=>{this._senders.push(t(this,o))})};let n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(r){this._senders=this._senders||[],n.apply(this,[r]),r.getTracks().forEach(o=>{let a=this._senders.find(c=>c.track===o);a&&this._senders.splice(this._senders.indexOf(a),1)})}}else if(typeof i=="object"&&i.RTCPeerConnection&&"getSenders"in i.RTCPeerConnection.prototype&&"createDTMFSender"in i.RTCPeerConnection.prototype&&i.RTCRtpSender&&!("dtmf"in i.RTCRtpSender.prototype)){let t=i.RTCPeerConnection.prototype.getSenders;i.RTCPeerConnection.prototype.getSenders=function(){let n=t.apply(this,[]);return n.forEach(s=>s._pc=this),n},Object.defineProperty(i.RTCRtpSender.prototype,"dtmf",{get(){return this._dtmf===void 0&&(this.track.kind==="audio"?this._dtmf=this._pc.createDTMFSender(this.track):this._dtmf=null),this._dtmf}})}}function sm(i,t){if(t.version>=67||!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender&&i.RTCRtpReceiver))return;if(!("getStats"in i.RTCRtpSender.prototype)){let n=i.RTCPeerConnection.prototype.getSenders;n&&(i.RTCPeerConnection.prototype.getSenders=function(){let o=n.apply(this,[]);return o.forEach(a=>a._pc=this),o});let s=i.RTCPeerConnection.prototype.addTrack;s&&(i.RTCPeerConnection.prototype.addTrack=function(){let o=s.apply(this,arguments);return o._pc=this,o}),i.RTCRtpSender.prototype.getStats=function(){let o=this;return this._pc.getStats().then(a=>tm(a,o.track,!0))}}if(!("getStats"in i.RTCRtpReceiver.prototype)){let n=i.RTCPeerConnection.prototype.getReceivers;n&&(i.RTCPeerConnection.prototype.getReceivers=function(){let r=n.apply(this,[]);return r.forEach(o=>o._pc=this),r}),hs(i,"track",s=>(s.receiver._pc=s.srcElement,s)),i.RTCRtpReceiver.prototype.getStats=function(){let r=this;return this._pc.getStats().then(o=>tm(o,r.track,!1))}}if(!("getStats"in i.RTCRtpSender.prototype&&"getStats"in i.RTCRtpReceiver.prototype))return;let e=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){if(arguments.length>0&&arguments[0]instanceof i.MediaStreamTrack){let s=arguments[0],r,o,a;return this.getSenders().forEach(c=>{c.track===s&&(r?a=!0:r=c)}),this.getReceivers().forEach(c=>(c.track===s&&(o?a=!0:o=c),c.track===s)),a||r&&o?Promise.reject(new DOMException("There are more than one sender or receiver for the track.","InvalidAccessError")):r?r.getStats():o?o.getStats():Promise.reject(new DOMException("There is no sender or receiver for the track.","InvalidAccessError"))}return e.apply(this,arguments)}}function q_(i){i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},Object.keys(this._shimmedLocalStreams).map(o=>this._shimmedLocalStreams[o][0])};let t=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(o,a){if(!a)return t.apply(this,arguments);this._shimmedLocalStreams=this._shimmedLocalStreams||{};let c=t.apply(this,arguments);return this._shimmedLocalStreams[a.id]?this._shimmedLocalStreams[a.id].indexOf(c)===-1&&this._shimmedLocalStreams[a.id].push(c):this._shimmedLocalStreams[a.id]=[a,c],c};let e=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(o){this._shimmedLocalStreams=this._shimmedLocalStreams||{},o.getTracks().forEach(l=>{if(this.getSenders().find(u=>u.track===l))throw new DOMException("Track already exists.","InvalidAccessError")});let a=this.getSenders();e.apply(this,arguments);let c=this.getSenders().filter(l=>a.indexOf(l)===-1);this._shimmedLocalStreams[o.id]=[o].concat(c)};let n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},delete this._shimmedLocalStreams[o.id],n.apply(this,arguments)};let s=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},o&&Object.keys(this._shimmedLocalStreams).forEach(a=>{let c=this._shimmedLocalStreams[a].indexOf(o);c!==-1&&this._shimmedLocalStreams[a].splice(c,1),this._shimmedLocalStreams[a].length===1&&delete this._shimmedLocalStreams[a]}),s.apply(this,arguments)}}function rm(i,t){if(!i.RTCPeerConnection)return;if(i.RTCPeerConnection.prototype.addTrack&&t.version>=65)return q_(i);let e=i.RTCPeerConnection.prototype.getLocalStreams;i.RTCPeerConnection.prototype.getLocalStreams=function(){let h=e.apply(this);return this._reverseStreams=this._reverseStreams||{},h.map(u=>this._reverseStreams[u.id])};let n=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(h){if(this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},h.getTracks().forEach(u=>{if(this.getSenders().find(d=>d.track===u))throw new DOMException("Track already exists.","InvalidAccessError")}),!this._reverseStreams[h.id]){let u=new i.MediaStream(h.getTracks());this._streams[h.id]=u,this._reverseStreams[u.id]=h,h=u}n.apply(this,[h])};let s=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(h){this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},s.apply(this,[this._streams[h.id]||h]),delete this._reverseStreams[this._streams[h.id]?this._streams[h.id].id:h.id],delete this._streams[h.id]},i.RTCPeerConnection.prototype.addTrack=function(h,u){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");let f=[].slice.call(arguments,1);if(f.length!==1||!f[0].getTracks().find(x=>x===h))throw new DOMException("The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.","NotSupportedError");if(this.getSenders().find(x=>x.track===h))throw new DOMException("Track already exists.","InvalidAccessError");this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{};let p=this._streams[u.id];if(p)p.addTrack(h),Promise.resolve().then(()=>{this.dispatchEvent(new Event("negotiationneeded"))});else{let x=new i.MediaStream([h]);this._streams[u.id]=x,this._reverseStreams[x.id]=u,this.addStream(x)}return this.getSenders().find(x=>x.track===h)};function r(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{let d=l._reverseStreams[f],p=l._streams[d.id];u=u.replace(new RegExp(p.id,"g"),d.id)}),new RTCSessionDescription({type:h.type,sdp:u})}function o(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{let d=l._reverseStreams[f],p=l._streams[d.id];u=u.replace(new RegExp(d.id,"g"),p.id)}),new RTCSessionDescription({type:h.type,sdp:u})}["createOffer","createAnswer"].forEach(function(l){let h=i.RTCPeerConnection.prototype[l],u={[l](){let f=arguments;return arguments.length&&typeof arguments[0]=="function"?h.apply(this,[p=>{let x=r(this,p);f[0].apply(null,[x])},p=>{f[1]&&f[1].apply(null,p)},arguments[2]]):h.apply(this,arguments).then(p=>r(this,p))}};i.RTCPeerConnection.prototype[l]=u[l]});let a=i.RTCPeerConnection.prototype.setLocalDescription;i.RTCPeerConnection.prototype.setLocalDescription=function(){return!arguments.length||!arguments[0].type?a.apply(this,arguments):(arguments[0]=o(this,arguments[0]),a.apply(this,arguments))};let c=Object.getOwnPropertyDescriptor(i.RTCPeerConnection.prototype,"localDescription");Object.defineProperty(i.RTCPeerConnection.prototype,"localDescription",{get(){let l=c.get.apply(this);return l.type===""?l:r(this,l)}}),i.RTCPeerConnection.prototype.removeTrack=function(h){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");if(!h._pc)throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.","TypeError");if(!(h._pc===this))throw new DOMException("Sender was not created by this connection.","InvalidAccessError");this._streams=this._streams||{};let f;Object.keys(this._streams).forEach(d=>{this._streams[d].getTracks().find(x=>h.track===x)&&(f=this._streams[d])}),f&&(f.getTracks().length===1?this.removeStream(this._reverseStreams[f.id]):f.removeTrack(h.track),this.dispatchEvent(new Event("negotiationneeded")))}}function Yu(i,t){!i.RTCPeerConnection&&i.webkitRTCPeerConnection&&(i.RTCPeerConnection=i.webkitRTCPeerConnection),i.RTCPeerConnection&&t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(e){let n=i.RTCPeerConnection.prototype[e],s={[e](){return arguments[0]=new(e==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[e]=s[e]})}function om(i,t){t.version>102||hs(i,"negotiationneeded",e=>{let n=e.target;if(!((t.version<72||n.getConfiguration&&n.getConfiguration().sdpSemantics==="plan-b")&&n.signalingState!=="stable"))return e})}var Ku={};Kc(Ku,{shimAddTransceiver:()=>dm,shimCreateAnswer:()=>gm,shimCreateOffer:()=>mm,shimGetDisplayMedia:()=>Y_,shimGetParameters:()=>pm,shimGetStats:()=>cm,shimGetUserMedia:()=>Zu,shimOnTrack:()=>am,shimPeerConnection:()=>Ju,shimRTCDataChannel:()=>fm,shimReceiverGetStats:()=>hm,shimRemoveStream:()=>um,shimSenderGetStats:()=>lm});function Zu(i,t){let e=i&&i.navigator;if(!e.mediaDevices)return;let n=i&&i.MediaStreamTrack;if(e.getUserMedia=function(s,r,o){Yo("navigator.getUserMedia","navigator.mediaDevices.getUserMedia"),e.mediaDevices.getUserMedia(s).then(r,o)},!(t.version>55&&"autoGainControl"in e.mediaDevices.getSupportedConstraints())){let s=function(o,a,c){a in o&&!(c in o)&&(o[c]=o[a],delete o[a])},r=e.mediaDevices.getUserMedia.bind(e.mediaDevices);if(e.mediaDevices.getUserMedia=function(o){return typeof o=="object"&&typeof o.audio=="object"&&(o=JSON.parse(JSON.stringify(o)),s(o.audio,"autoGainControl","mozAutoGainControl"),s(o.audio,"noiseSuppression","mozNoiseSuppression")),r(o)},n&&n.prototype.getSettings){let o=n.prototype.getSettings;n.prototype.getSettings=function(){let a=o.apply(this,arguments);return s(a,"mozAutoGainControl","autoGainControl"),s(a,"mozNoiseSuppression","noiseSuppression"),a}}if(n&&n.prototype.applyConstraints){let o=n.prototype.applyConstraints;n.prototype.applyConstraints=function(a){return this.kind==="audio"&&typeof a=="object"&&(a=JSON.parse(JSON.stringify(a)),s(a,"autoGainControl","mozAutoGainControl"),s(a,"noiseSuppression","mozNoiseSuppression")),o.apply(this,[a])}}}}function Y_(i,t){i.navigator.mediaDevices&&(i.navigator.mediaDevices&&"getDisplayMedia"in i.navigator.mediaDevices||(i.navigator.mediaDevices.getDisplayMedia=function(n){if(!(n&&n.video)){let s=new DOMException("getDisplayMedia without video constraints is undefined");return s.name="NotFoundError",s.code=8,Promise.reject(s)}return n.video===!0?n.video={mediaSource:t}:n.video.mediaSource=t,i.navigator.mediaDevices.getUserMedia(n)}))}function am(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function Ju(i,t){typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||(!i.RTCPeerConnection&&i.mozRTCPeerConnection&&(i.RTCPeerConnection=i.mozRTCPeerConnection),t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(e){let n=i.RTCPeerConnection.prototype[e],s={[e](){return arguments[0]=new(e==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[e]=s[e]}))}function cm(i,t){if(typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||t.version>=151)return;let e={inboundrtp:"inbound-rtp",outboundrtp:"outbound-rtp",candidatepair:"candidate-pair",localcandidate:"local-candidate",remotecandidate:"remote-candidate"},n=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){let[r,o,a]=arguments;return this.signalingState==="closed"?Promise.resolve(new Map):n.apply(this,[r||null]).then(c=>{if(t.version<53&&!o)try{c.forEach(l=>{l.type=e[l.type]||l.type})}catch(l){if(l.name!=="TypeError")throw l;c.forEach((h,u)=>{c.set(u,Object.assign({},h,{type:e[h.type]||h.type}))})}return c}).then(o,a)}}function lm(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpSender.prototype)return;let t=i.RTCPeerConnection.prototype.getSenders;t&&(i.RTCPeerConnection.prototype.getSenders=function(){let s=t.apply(this,[]);return s.forEach(r=>r._pc=this),s});let e=i.RTCPeerConnection.prototype.addTrack;e&&(i.RTCPeerConnection.prototype.addTrack=function(){let s=e.apply(this,arguments);return s._pc=this,s}),i.RTCRtpSender.prototype.getStats=function(){return this.track?this._pc.getStats(this.track):Promise.resolve(new Map)}}function hm(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpReceiver.prototype)return;let t=i.RTCPeerConnection.prototype.getReceivers;t&&(i.RTCPeerConnection.prototype.getReceivers=function(){let n=t.apply(this,[]);return n.forEach(s=>s._pc=this),n}),hs(i,"track",e=>(e.receiver._pc=e.srcElement,e)),i.RTCRtpReceiver.prototype.getStats=function(){return this._pc.getStats(this.track)}}function um(i){!i.RTCPeerConnection||"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(e){Yo("removeStream","removeTrack"),this.getSenders().forEach(n=>{n.track&&e.getTracks().includes(n.track)&&this.removeTrack(n)})})}function fm(i){i.DataChannel&&!i.RTCDataChannel&&(i.RTCDataChannel=i.DataChannel)}function dm(i,t){if(!(typeof i=="object"&&i.RTCPeerConnection)||t.version>=110)return;let e=i.RTCPeerConnection.prototype.addTransceiver;e&&(i.RTCPeerConnection.prototype.addTransceiver=function(){this.setParametersPromises=[];let s=arguments[1]&&arguments[1].sendEncodings;s===void 0&&(s=[]),s=[...s];let r=s.length>0;r&&s.forEach(a=>{if("rid"in a&&!/^[a-z0-9]{0,16}$/i.test(a.rid))throw new TypeError("Invalid RID value provided.");if("scaleResolutionDownBy"in a&&!(parseFloat(a.scaleResolutionDownBy)>=1))throw new RangeError("scale_resolution_down_by must be >= 1.0");if("maxFramerate"in a&&!(parseFloat(a.maxFramerate)>=0))throw new RangeError("max_framerate must be >= 0.0")});let o=e.apply(this,arguments);if(r){let{sender:a}=o,c=a.getParameters();(!("encodings"in c)||c.encodings.length===1&&Object.keys(c.encodings[0]).length===0)&&(c.encodings=s,a.sendEncodings=s,this.setParametersPromises.push(a.setParameters(c).then(()=>{delete a.sendEncodings}).catch(()=>{delete a.sendEncodings})))}return o})}function pm(i,t){if(!(typeof i=="object"&&i.RTCRtpSender)||t.version>=110)return;let e=i.RTCRtpSender.prototype.getParameters;e&&(i.RTCRtpSender.prototype.getParameters=function(){let s=e.apply(this,arguments);return"encodings"in s||(s.encodings=[].concat(this.sendEncodings||[{}])),s})}function mm(i,t){if(!(typeof i=="object"&&i.RTCPeerConnection)||t.version>=110)return;let e=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>e.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):e.apply(this,arguments)}}function gm(i,t){if(!(typeof i=="object"&&i.RTCPeerConnection)||t.version>=110)return;let e=i.RTCPeerConnection.prototype.createAnswer;i.RTCPeerConnection.prototype.createAnswer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>e.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):e.apply(this,arguments)}}var ju={};Kc(ju,{shimAudioContext:()=>Tm,shimCallbacksAPI:()=>xm,shimConstraints:()=>$_,shimCreateOfferLegacy:()=>bm,shimGetUserMedia:()=>vm,shimLocalStreamsAPI:()=>ym,shimRTCIceServerUrls:()=>Sm,shimRemoteStreamsAPI:()=>_m,shimTrackEventTransceiver:()=>Mm});function ym(i){if(!(typeof i!="object"||!i.RTCPeerConnection)){if("getLocalStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._localStreams||(this._localStreams=[]),this._localStreams}),!("addStream"in i.RTCPeerConnection.prototype)){let t=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addStream=function(n){this._localStreams||(this._localStreams=[]),this._localStreams.includes(n)||this._localStreams.push(n),n.getAudioTracks().forEach(s=>t.call(this,s,n)),n.getVideoTracks().forEach(s=>t.call(this,s,n))},i.RTCPeerConnection.prototype.addTrack=function(n,...s){return s&&s.forEach(r=>{this._localStreams?this._localStreams.includes(r)||this._localStreams.push(r):this._localStreams=[r]}),t.apply(this,arguments)}}"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(e){this._localStreams||(this._localStreams=[]);let n=this._localStreams.indexOf(e);if(n===-1)return;this._localStreams.splice(n,1);let s=e.getTracks();this.getSenders().forEach(r=>{s.includes(r.track)&&this.removeTrack(r)})})}}function _m(i){if(!(typeof i!="object"||!i.RTCPeerConnection)&&("getRemoteStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getRemoteStreams=function(){return this._remoteStreams?this._remoteStreams:[]}),!("onaddstream"in i.RTCPeerConnection.prototype))){Object.defineProperty(i.RTCPeerConnection.prototype,"onaddstream",{get(){return this._onaddstream},set(e){this._onaddstream&&(this.removeEventListener("addstream",this._onaddstream),this.removeEventListener("track",this._onaddstreampoly)),this.addEventListener("addstream",this._onaddstream=e),this.addEventListener("track",this._onaddstreampoly=n=>{n.streams.forEach(s=>{if(this._remoteStreams||(this._remoteStreams=[]),this._remoteStreams.includes(s))return;this._remoteStreams.push(s);let r=new Event("addstream");r.stream=s,this.dispatchEvent(r)})})}});let t=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){let n=this;return this._onaddstreampoly||this.addEventListener("track",this._onaddstreampoly=function(s){s.streams.forEach(r=>{if(n._remoteStreams||(n._remoteStreams=[]),n._remoteStreams.indexOf(r)>=0)return;n._remoteStreams.push(r);let o=new Event("addstream");o.stream=r,n.dispatchEvent(o)})}),t.apply(n,arguments)}}}function xm(i){if(typeof i!="object"||!i.RTCPeerConnection)return;let t=i.RTCPeerConnection.prototype,e=t.createOffer,n=t.createAnswer,s=t.setLocalDescription,r=t.setRemoteDescription,o=t.addIceCandidate;t.createOffer=function(l,h){let u=arguments.length>=2?arguments[2]:arguments[0],f=e.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f},t.createAnswer=function(l,h){let u=arguments.length>=2?arguments[2]:arguments[0],f=n.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f};let a=function(c,l,h){let u=s.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u};t.setLocalDescription=a,a=function(c,l,h){let u=r.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},t.setRemoteDescription=a,a=function(c,l,h){let u=o.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},t.addIceCandidate=a}function vm(i){let t=i&&i.navigator;if(t.mediaDevices&&t.mediaDevices.getUserMedia){let e=t.mediaDevices,n=e.getUserMedia.bind(e);t.mediaDevices.getUserMedia=s=>n($_(s))}!t.getUserMedia&&t.mediaDevices&&t.mediaDevices.getUserMedia&&(t.getUserMedia=function(n,s,r){t.mediaDevices.getUserMedia(n).then(s,r)}.bind(t))}function $_(i){return i&&i.video!==void 0?Object.assign({},i,{video:Qp(i.video)}):i}function Sm(i){if(!i.RTCPeerConnection)return;let t=i.RTCPeerConnection;i.RTCPeerConnection=function(n,s){if(n&&n.iceServers){let r=[];for(let o=0;o<n.iceServers.length;o++){let a=n.iceServers[o];a.urls===void 0&&a.url?(Yo("RTCIceServer.url","RTCIceServer.urls"),a=JSON.parse(JSON.stringify(a)),a.urls=a.url,delete a.url,r.push(a)):r.push(n.iceServers[o])}n.iceServers=r}return new t(n,s)},i.RTCPeerConnection.prototype=t.prototype,"generateCertificate"in t&&Object.defineProperty(i.RTCPeerConnection,"generateCertificate",{get(){return t.generateCertificate}})}function Mm(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function bm(i){let t=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(n){if(n){typeof n.offerToReceiveAudio<"u"&&(n.offerToReceiveAudio=!!n.offerToReceiveAudio);let s=this.getTransceivers().find(o=>o.receiver.track.kind==="audio");n.offerToReceiveAudio===!1&&s?s.direction==="sendrecv"?s.setDirection?s.setDirection("sendonly"):s.direction="sendonly":s.direction==="recvonly"&&(s.setDirection?s.setDirection("inactive"):s.direction="inactive"):n.offerToReceiveAudio===!0&&!s&&this.addTransceiver("audio",{direction:"recvonly"}),typeof n.offerToReceiveVideo<"u"&&(n.offerToReceiveVideo=!!n.offerToReceiveVideo);let r=this.getTransceivers().find(o=>o.receiver.track.kind==="video");n.offerToReceiveVideo===!1&&r?r.direction==="sendrecv"?r.setDirection?r.setDirection("sendonly"):r.direction="sendonly":r.direction==="recvonly"&&(r.setDirection?r.setDirection("inactive"):r.direction="inactive"):n.offerToReceiveVideo===!0&&!r&&this.addTransceiver("video",{direction:"recvonly"})}return t.apply(this,arguments)}}function Tm(i){typeof i!="object"||i.AudioContext||(i.AudioContext=i.webkitAudioContext)}var Am={};Kc(Am,{removeExtmapAllowMixed:()=>ef,shimAddIceCandidateNullOrEmpty:()=>Lc,shimConnectionState:()=>tf,shimMaxMessageSize:()=>Pc,shimParameterlessSetLocalDescription:()=>Dc,shimRTCIceCandidate:()=>Rc,shimRTCIceCandidateRelayProtocol:()=>Qu,shimSendThrowTypeError:()=>Ic});var $o=C0(wm());function Rc(i){if(!i.RTCIceCandidate||i.RTCIceCandidate&&"foundation"in i.RTCIceCandidate.prototype)return;let t=i.RTCIceCandidate;i.RTCIceCandidate=function(n){if(typeof n=="object"&&n.candidate&&n.candidate.indexOf("a=")===0&&(n=JSON.parse(JSON.stringify(n)),n.candidate=n.candidate.substring(2)),n.candidate&&n.candidate.length){let s=new t(n),r=$o.default.parseCandidate(n.candidate);for(let o in r)o in s||Object.defineProperty(s,o,{value:r[o]});return s.toJSON=function(){return{candidate:s.candidate,sdpMid:s.sdpMid,sdpMLineIndex:s.sdpMLineIndex,usernameFragment:s.usernameFragment}},s}return new t(n)},i.RTCIceCandidate.prototype=t.prototype,hs(i,"icecandidate",e=>(e.candidate&&Object.defineProperty(e,"candidate",{value:new i.RTCIceCandidate(e.candidate),writable:"false"}),e))}function Qu(i){!i.RTCIceCandidate||i.RTCIceCandidate&&"relayProtocol"in i.RTCIceCandidate.prototype||hs(i,"icecandidate",t=>{if(t.candidate){let e=$o.default.parseCandidate(t.candidate.candidate);e.type==="relay"&&(t.candidate.relayProtocol={0:"tls",1:"tcp",2:"udp"}[e.priority>>24])}return t})}function Pc(i,t){if(!i.RTCPeerConnection||t.browser==="chrome"&&t.version>102||t.browser==="firefox"&&t.version>=113)return;"sctp"in i.RTCPeerConnection.prototype||Object.defineProperty(i.RTCPeerConnection.prototype,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp}});let e=function(a){if(!a||!a.sdp)return!1;let c=$o.default.splitSections(a.sdp);return c.shift(),c.some(l=>{let h=$o.default.parseMLine(l);return h&&h.kind==="application"&&h.protocol.indexOf("SCTP")!==-1})},n=function(a){let c=a.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);if(c===null||c.length<2)return-1;let l=parseInt(c[1],10);return l!==l?-1:l},s=function(a){let c=65536;return t.browser==="firefox"&&(t.version<57?a===-1?c=16384:c=2147483637:t.version<60?c=t.version===57?65535:65536:c=2147483637),c},r=function(a,c){let l=65536;t.browser==="firefox"&&t.version===57&&(l=65535);let h=$o.default.matchPrefix(a.sdp,"a=max-message-size:");return h.length>0?l=parseInt(h[0].substring(19),10):t.browser==="firefox"&&c!==-1&&(l=2147483637),l},o=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){if(this._sctp=null,t.browser==="chrome"&&t.version>=76){let{sdpSemantics:c}=this.getConfiguration();c==="plan-b"&&Object.defineProperty(this,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp},enumerable:!0,configurable:!0})}if(e(arguments[0])){let c=n(arguments[0]),l=s(c),h=r(arguments[0],c),u;l===0&&h===0?u=Number.POSITIVE_INFINITY:l===0||h===0?u=Math.max(l,h):u=Math.min(l,h);let f={};Object.defineProperty(f,"maxMessageSize",{get(){return u}}),this._sctp=f}return o.apply(this,arguments)}}function Ic(i,t){if(!(i.RTCPeerConnection&&"createDataChannel"in i.RTCPeerConnection.prototype)||t.browser==="chrome"&&t.version>=149||t.browser==="firefox"&&t.version>60)return;function e(s,r){let o=s.send;s.send=function(){let c=arguments[0],l=c.length||c.size||c.byteLength;if(s.readyState==="open"&&r.sctp&&l>r.sctp.maxMessageSize)throw new TypeError("Message too large (can send a maximum of "+r.sctp.maxMessageSize+" bytes)");return o.apply(s,arguments)}}let n=i.RTCPeerConnection.prototype.createDataChannel;i.RTCPeerConnection.prototype.createDataChannel=function(){let r=n.apply(this,arguments);return e(r,this),r},hs(i,"datachannel",s=>(e(s.channel,s.target),s))}function tf(i){if(!i.RTCPeerConnection||"connectionState"in i.RTCPeerConnection.prototype)return;let t=i.RTCPeerConnection.prototype;Object.defineProperty(t,"connectionState",{get(){return{completed:"connected",checking:"connecting"}[this.iceConnectionState]||this.iceConnectionState},enumerable:!0,configurable:!0}),Object.defineProperty(t,"onconnectionstatechange",{get(){return this._onconnectionstatechange||null},set(e){this._onconnectionstatechange&&(this.removeEventListener("connectionstatechange",this._onconnectionstatechange),delete this._onconnectionstatechange),e&&this.addEventListener("connectionstatechange",this._onconnectionstatechange=e)},enumerable:!0,configurable:!0}),["setLocalDescription","setRemoteDescription"].forEach(e=>{let n=t[e];t[e]=function(){return this._connectionstatechangepoly||(this._connectionstatechangepoly=s=>{let r=s.target;if(r._lastConnectionState!==r.connectionState){r._lastConnectionState=r.connectionState;let o=new Event("connectionstatechange",s);r.dispatchEvent(o)}return s},this.addEventListener("iceconnectionstatechange",this._connectionstatechangepoly)),n.apply(this,arguments)}})}function ef(i,t){if(!i.RTCPeerConnection||t.browser==="chrome"&&t.version>=71||t.browser==="safari"&&t._safariVersion>=13.1)return;let e=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(s){if(s&&s.sdp&&s.sdp.indexOf(`
a=extmap-allow-mixed`)!==-1){let r=s.sdp.split(`
`).filter(o=>o.trim()!=="a=extmap-allow-mixed").join(`
`);i.RTCSessionDescription&&s instanceof i.RTCSessionDescription?arguments[0]=new i.RTCSessionDescription({type:s.type,sdp:r}):s.sdp=r}return e.apply(this,arguments)}}function Lc(i,t){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;let e=i.RTCPeerConnection.prototype.addIceCandidate;!e||e.length===0||(i.RTCPeerConnection.prototype.addIceCandidate=function(){return arguments[0]?(t.browser==="chrome"&&t.version<78||t.browser==="firefox"&&t.version<68||t.browser==="safari")&&arguments[0]&&arguments[0].candidate===""?Promise.resolve():e.apply(this,arguments):(arguments[1]&&arguments[1].apply(null),Promise.resolve())})}function Dc(i,t){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;let e=i.RTCPeerConnection.prototype.setLocalDescription;!e||e.length===0||(i.RTCPeerConnection.prototype.setLocalDescription=function(){let s=arguments[0]||{};if(typeof s!="object"||s.type&&s.sdp)return e.apply(this,arguments);if(s={type:s.type,sdp:s.sdp},!s.type)switch(this.signalingState){case"stable":case"have-local-offer":case"have-remote-pranswer":s.type="offer";break;default:s.type="answer";break}return s.sdp||s.type!=="offer"&&s.type!=="answer"?e.apply(this,[s]):(s.type==="offer"?this.createOffer:this.createAnswer).apply(this).then(o=>e.apply(this,[o]))})}var zE=C0(wm());function Z_({window:i}={},t={shimChrome:!0,shimFirefox:!0,shimSafari:!0}){let e=Cc,n=W_(i),s={browserDetails:n,commonShim:Am,extractVersion:qo,disableLog:H_,disableWarnings:G_,sdp:zE};switch(n.browser){case"chrome":if(!$u||!Yu||!t.shimChrome)return e("Chrome shim is not included in this adapter release."),s;if(n.version===null)return e("Chrome shim can not determine version, not shimming."),s;e("adapter.js shimming chrome."),s.browserShim=$u,Lc(i,n),Dc(i,n),qu(i,n),em(i,n),Yu(i,n),nm(i,n),rm(i,n),im(i,n),sm(i,n),om(i,n),Rc(i,n),Qu(i,n),tf(i,n),Pc(i,n),Ic(i,n),ef(i,n);break;case"firefox":if(!Ku||!Ju||!t.shimFirefox)return e("Firefox shim is not included in this adapter release."),s;e("adapter.js shimming firefox."),s.browserShim=Ku,Lc(i,n),Dc(i,n),Zu(i,n),Ju(i,n),cm(i,n),am(i,n),um(i,n),lm(i,n),hm(i,n),fm(i,n),dm(i,n),pm(i,n),mm(i,n),gm(i,n),Rc(i,n),tf(i,n),Pc(i,n),Ic(i,n);break;case"safari":if(!ju||!t.shimSafari)return e("Safari shim is not included in this adapter release."),s;e("adapter.js shimming safari."),s.browserShim=ju,Lc(i,n),Dc(i,n),Sm(i,n),bm(i,n),xm(i,n),ym(i,n),_m(i,n),Mm(i,n),vm(i,n),Tm(i,n),Rc(i,n),Qu(i,n),Pc(i,n),Ic(i,n),ef(i,n);break;default:e("Unsupported browser!");break}return s}var VE=Z_({window:typeof window>"u"?void 0:window}),Cm=VE;function Nr(i,t,e,n){Object.defineProperty(i,t,{get:e,set:n,enumerable:!0,configurable:!0})}var sf=class{constructor(){this.chunkedMTU=16300,this._dataCount=1,this.chunk=t=>{let e=[],n=t.byteLength,s=Math.ceil(n/this.chunkedMTU),r=0,o=0;for(;o<n;){let a=Math.min(n,o+this.chunkedMTU),c=t.slice(o,a),l={__peerData:this._dataCount,n:r,data:c,total:s};e.push(l),o=a,r++}return this._dataCount++,e}}};function HE(i){let t=0;for(let s of i)t+=s.byteLength;let e=new Uint8Array(t),n=0;for(let s of i)e.set(s,n),n+=s.byteLength;return e}var Rm=Cm.default||Cm,Nc=new class{isWebRTCSupported(){return typeof RTCPeerConnection<"u"}isBrowserSupported(){let i=this.getBrowser(),t=this.getVersion();return this.supportedBrowsers.includes(i)?i==="chrome"?t>=this.minChromeVersion:i==="firefox"?t>=this.minFirefoxVersion:i==="safari"?!this.isIOS&&t>=this.minSafariVersion:!1:!1}getBrowser(){return Rm.browserDetails.browser}getVersion(){return Rm.browserDetails.version||0}isUnifiedPlanSupported(){let i=this.getBrowser(),t=Rm.browserDetails.version||0;if(i==="chrome"&&t<this.minChromeVersion)return!1;if(i==="firefox"&&t>=this.minFirefoxVersion)return!0;if(!window.RTCRtpTransceiver||!("currentDirection"in RTCRtpTransceiver.prototype))return!1;let e,n=!1;try{e=new RTCPeerConnection,e.addTransceiver("audio"),n=!0}catch{}finally{e&&e.close()}return n}toString(){return`Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`}constructor(){this.isIOS=typeof navigator<"u"?["iPad","iPhone","iPod"].includes(navigator.platform):!1,this.supportedBrowsers=["firefox","chrome","safari"],this.minFirefoxVersion=59,this.minChromeVersion=72,this.minSafariVersion=605}},GE=i=>!i||/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(i),K_=()=>Math.random().toString(36).slice(2),J_={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],sdpSemantics:"unified-plan"},Pm=class extends sf{noop(){}blobToArrayBuffer(t,e){let n=new FileReader;return n.onload=function(s){s.target&&e(s.target.result)},n.readAsArrayBuffer(t),n}binaryStringToArrayBuffer(t){let e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n)&255;return e.buffer}isSecure(){return location.protocol==="https:"}constructor(...t){super(...t),this.CLOUD_HOST="0.peerjs.com",this.CLOUD_PORT=443,this.chunkedBrowsers={Chrome:1,chrome:1},this.defaultConfig=J_,this.browser=Nc.getBrowser(),this.browserVersion=Nc.getVersion(),this.pack=Kp,this.unpack=Jp,this.supports=(function(){let e={browser:Nc.isBrowserSupported(),webRTC:Nc.isWebRTCSupported(),audioVideo:!1,data:!1,binaryBlob:!1,reliable:!1};if(!e.webRTC)return e;let n;try{n=new RTCPeerConnection(J_),e.audioVideo=!0;let s;try{s=n.createDataChannel("_PEERJSTEST",{ordered:!0}),e.data=!0,e.reliable=!!s.ordered;try{s.binaryType="blob",e.binaryBlob=!Nc.isIOS}catch{}}catch{}finally{s&&s.close()}}catch{}finally{n&&n.close()}return e})(),this.validateId=GE,this.randomToken=K_}},oi=new Pm,WE="PeerJS: ";var Im=class{get logLevel(){return this._logLevel}set logLevel(t){this._logLevel=t}log(...t){this._logLevel>=3&&this._print(3,...t)}warn(...t){this._logLevel>=2&&this._print(2,...t)}error(...t){this._logLevel>=1&&this._print(1,...t)}setLogFunction(t){this._print=t}_print(t,...e){let n=[WE,...e];for(let s in n)n[s]instanceof Error&&(n[s]="("+n[s].name+") "+n[s].message);t>=3?console.log(...n):t>=2?console.warn("WARNING",...n):t>=1&&console.error("ERROR",...n)}constructor(){this._logLevel=0}},Lt=new Im,km={},XE=Object.prototype.hasOwnProperty,jn="~";function Fc(){}Object.create&&(Fc.prototype=Object.create(null),new Fc().__proto__||(jn=!1));function qE(i,t,e){this.fn=i,this.context=t,this.once=e||!1}function j_(i,t,e,n,s){if(typeof e!="function")throw new TypeError("The listener must be a function");var r=new qE(e,n||i,s),o=jn?jn+t:t;return i._events[o]?i._events[o].fn?i._events[o]=[i._events[o],r]:i._events[o].push(r):(i._events[o]=r,i._eventsCount++),i}function nf(i,t){--i._eventsCount===0?i._events=new Fc:delete i._events[t]}function Hn(){this._events=new Fc,this._eventsCount=0}Hn.prototype.eventNames=function(){var t=[],e,n;if(this._eventsCount===0)return t;for(n in e=this._events)XE.call(e,n)&&t.push(jn?n.slice(1):n);return Object.getOwnPropertySymbols?t.concat(Object.getOwnPropertySymbols(e)):t};Hn.prototype.listeners=function(t){var e=jn?jn+t:t,n=this._events[e];if(!n)return[];if(n.fn)return[n.fn];for(var s=0,r=n.length,o=new Array(r);s<r;s++)o[s]=n[s].fn;return o};Hn.prototype.listenerCount=function(t){var e=jn?jn+t:t,n=this._events[e];return n?n.fn?1:n.length:0};Hn.prototype.emit=function(t,e,n,s,r,o){var a=jn?jn+t:t;if(!this._events[a])return!1;var c=this._events[a],l=arguments.length,h,u;if(c.fn){switch(c.once&&this.removeListener(t,c.fn,void 0,!0),l){case 1:return c.fn.call(c.context),!0;case 2:return c.fn.call(c.context,e),!0;case 3:return c.fn.call(c.context,e,n),!0;case 4:return c.fn.call(c.context,e,n,s),!0;case 5:return c.fn.call(c.context,e,n,s,r),!0;case 6:return c.fn.call(c.context,e,n,s,r,o),!0}for(u=1,h=new Array(l-1);u<l;u++)h[u-1]=arguments[u];c.fn.apply(c.context,h)}else{var f=c.length,d;for(u=0;u<f;u++)switch(c[u].once&&this.removeListener(t,c[u].fn,void 0,!0),l){case 1:c[u].fn.call(c[u].context);break;case 2:c[u].fn.call(c[u].context,e);break;case 3:c[u].fn.call(c[u].context,e,n);break;case 4:c[u].fn.call(c[u].context,e,n,s);break;default:if(!h)for(d=1,h=new Array(l-1);d<l;d++)h[d-1]=arguments[d];c[u].fn.apply(c[u].context,h)}}return!0};Hn.prototype.on=function(t,e,n){return j_(this,t,e,n,!1)};Hn.prototype.once=function(t,e,n){return j_(this,t,e,n,!0)};Hn.prototype.removeListener=function(t,e,n,s){var r=jn?jn+t:t;if(!this._events[r])return this;if(!e)return nf(this,r),this;var o=this._events[r];if(o.fn)o.fn===e&&(!s||o.once)&&(!n||o.context===n)&&nf(this,r);else{for(var a=0,c=[],l=o.length;a<l;a++)(o[a].fn!==e||s&&!o[a].once||n&&o[a].context!==n)&&c.push(o[a]);c.length?this._events[r]=c.length===1?c[0]:c:nf(this,r)}return this};Hn.prototype.removeAllListeners=function(t){var e;return t?(e=jn?jn+t:t,this._events[e]&&nf(this,e)):(this._events=new Fc,this._eventsCount=0),this};Hn.prototype.off=Hn.prototype.removeListener;Hn.prototype.addListener=Hn.prototype.on;Hn.prefixed=jn;Hn.EventEmitter=Hn;km=Hn;var Ur={};Nr(Ur,"ConnectionType",()=>or);Nr(Ur,"PeerErrorType",()=>vn);Nr(Ur,"BaseConnectionErrorType",()=>Lm);Nr(Ur,"DataConnectionErrorType",()=>Bm);Nr(Ur,"SerializationType",()=>hf);Nr(Ur,"SocketEventType",()=>rr);Nr(Ur,"ServerMessageType",()=>Vn);var or=(function(i){return i.Data="data",i.Media="media",i})({}),vn=(function(i){return i.BrowserIncompatible="browser-incompatible",i.Disconnected="disconnected",i.InvalidID="invalid-id",i.InvalidKey="invalid-key",i.Network="network",i.PeerUnavailable="peer-unavailable",i.SslUnavailable="ssl-unavailable",i.ServerError="server-error",i.SocketError="socket-error",i.SocketClosed="socket-closed",i.UnavailableID="unavailable-id",i.WebRTC="webrtc",i})({}),Lm=(function(i){return i.NegotiationFailed="negotiation-failed",i.ConnectionClosed="connection-closed",i})({}),Bm=(function(i){return i.NotOpenYet="not-open-yet",i.MessageToBig="message-too-big",i})({}),hf=(function(i){return i.Binary="binary",i.BinaryUTF8="binary-utf8",i.JSON="json",i.None="raw",i})({}),rr=(function(i){return i.Message="message",i.Disconnected="disconnected",i.Error="error",i.Close="close",i})({}),Vn=(function(i){return i.Heartbeat="HEARTBEAT",i.Candidate="CANDIDATE",i.Offer="OFFER",i.Answer="ANSWER",i.Open="OPEN",i.Error="ERROR",i.IdTaken="ID-TAKEN",i.InvalidKey="INVALID-KEY",i.Leave="LEAVE",i.Expire="EXPIRE",i})({}),Q_="1.5.5",Dm=class extends km.EventEmitter{constructor(t,e,n,s,r,o=5e3){super(),this.pingInterval=o,this._disconnected=!0,this._messagesQueue=[];let a=t?"wss://":"ws://";this._baseUrl=a+e+":"+n+s+"peerjs?key="+r}start(t,e){this._id=t;let n=`${this._baseUrl}&id=${t}&token=${e}`;this._socket||!this._disconnected||(this._socket=new WebSocket(n+"&version="+Q_),this._disconnected=!1,this._socket.onmessage=s=>{let r;try{r=JSON.parse(s.data),Lt.log("Server message received:",r)}catch{Lt.log("Invalid server message",s.data);return}this.emit(rr.Message,r)},this._socket.onclose=s=>{this._disconnected||(Lt.log("Socket closed.",s),this._cleanup(),this._disconnected=!0,this.emit(rr.Disconnected))},this._socket.onopen=()=>{this._disconnected||(this._sendQueuedMessages(),Lt.log("Socket open"),this._scheduleHeartbeat())})}_scheduleHeartbeat(){this._wsPingTimer=setTimeout(()=>{this._sendHeartbeat()},this.pingInterval)}_sendHeartbeat(){if(!this._wsOpen()){Lt.log("Cannot send heartbeat, because socket closed");return}let t=JSON.stringify({type:Vn.Heartbeat});this._socket.send(t),this._scheduleHeartbeat()}_wsOpen(){return!!this._socket&&this._socket.readyState===1}_sendQueuedMessages(){let t=[...this._messagesQueue];this._messagesQueue=[];for(let e of t)this.send(e)}send(t){if(this._disconnected)return;if(!this._id){this._messagesQueue.push(t);return}if(!t.type){this.emit(rr.Error,"Invalid message");return}if(!this._wsOpen())return;let e=JSON.stringify(t);this._socket.send(e)}close(){this._disconnected||(this._cleanup(),this._disconnected=!0)}_cleanup(){this._socket&&(this._socket.onopen=this._socket.onmessage=this._socket.onclose=null,this._socket.close(),this._socket=void 0),clearTimeout(this._wsPingTimer)}},rf=class{constructor(t){this.connection=t}startConnection(t){let e=this._startPeerConnection();if(this.connection.peerConnection=e,this.connection.type===or.Media&&t._stream&&this._addTracksToConnection(t._stream,e),t.originator){let n=this.connection,s={ordered:!!t.reliable},r=e.createDataChannel(n.label,s);n._initializeDataChannel(r),this._makeOffer()}else this.handleSDP("OFFER",t.sdp)}_startPeerConnection(){Lt.log("Creating RTCPeerConnection.");let t=new RTCPeerConnection(this.connection.provider.options.config);return this._setupListeners(t),t}_setupListeners(t){let e=this.connection.peer,n=this.connection.connectionId,s=this.connection.type,r=this.connection.provider;Lt.log("Listening for ICE candidates."),t.onicecandidate=o=>{!o.candidate||!o.candidate.candidate||(Lt.log(`Received ICE candidates for ${e}:`,o.candidate),r.socket.send({type:Vn.Candidate,payload:{candidate:o.candidate,type:s,connectionId:n},dst:e}))},t.oniceconnectionstatechange=()=>{switch(t.iceConnectionState){case"failed":Lt.log("iceConnectionState is failed, closing connections to "+e),this.connection.emitError(Lm.NegotiationFailed,"Negotiation of connection to "+e+" failed."),this.connection.close();break;case"closed":Lt.log("iceConnectionState is closed, closing connections to "+e),this.connection.emitError(Lm.ConnectionClosed,"Connection to "+e+" closed."),this.connection.close();break;case"disconnected":Lt.log("iceConnectionState changed to disconnected on the connection with "+e);break;case"completed":t.onicecandidate=()=>{};break}this.connection.emit("iceStateChanged",t.iceConnectionState)},Lt.log("Listening for data channel"),t.ondatachannel=o=>{Lt.log("Received data channel");let a=o.channel;r.getConnection(e,n)._initializeDataChannel(a)},Lt.log("Listening for remote stream"),t.ontrack=o=>{Lt.log("Received remote stream");let a=o.streams[0],c=r.getConnection(e,n);if(c.type===or.Media){let l=c;this._addStreamToMediaConnection(a,l)}}}cleanup(){Lt.log("Cleaning up PeerConnection to "+this.connection.peer);let t=this.connection.peerConnection;if(!t)return;this.connection.peerConnection=null,t.onicecandidate=t.oniceconnectionstatechange=t.ondatachannel=t.ontrack=()=>{};let e=t.signalingState!=="closed",n=!1,s=this.connection.dataChannel;s&&(n=!!s.readyState&&s.readyState!=="closed"),(e||n)&&t.close()}async _makeOffer(){let t=this.connection.peerConnection,e=this.connection.provider;try{let n=await t.createOffer(this.connection.options.constraints);Lt.log("Created offer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await t.setLocalDescription(n),Lt.log("Set localDescription:",n,`for:${this.connection.peer}`);let s={sdp:n,type:this.connection.type,connectionId:this.connection.connectionId,metadata:this.connection.metadata};if(this.connection.type===or.Data){let r=this.connection;s={...s,label:r.label,reliable:r.reliable,serialization:r.serialization}}e.socket.send({type:Vn.Offer,payload:s,dst:this.connection.peer})}catch(s){s!="OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer"&&(e.emitError(vn.WebRTC,s),Lt.log("Failed to setLocalDescription, ",s))}}catch(n){e.emitError(vn.WebRTC,n),Lt.log("Failed to createOffer, ",n)}}async _makeAnswer(){let t=this.connection.peerConnection,e=this.connection.provider;try{let n=await t.createAnswer();Lt.log("Created answer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await t.setLocalDescription(n),Lt.log("Set localDescription:",n,`for:${this.connection.peer}`),e.socket.send({type:Vn.Answer,payload:{sdp:n,type:this.connection.type,connectionId:this.connection.connectionId},dst:this.connection.peer})}catch(s){e.emitError(vn.WebRTC,s),Lt.log("Failed to setLocalDescription, ",s)}}catch(n){e.emitError(vn.WebRTC,n),Lt.log("Failed to create answer, ",n)}}async handleSDP(t,e){e=new RTCSessionDescription(e);let n=this.connection.peerConnection,s=this.connection.provider;Lt.log("Setting remote description",e);let r=this;try{await n.setRemoteDescription(e),Lt.log(`Set remoteDescription:${t} for:${this.connection.peer}`),t==="OFFER"&&await r._makeAnswer()}catch(o){s.emitError(vn.WebRTC,o),Lt.log("Failed to setRemoteDescription, ",o)}}async handleCandidate(t){Lt.log("handleCandidate:",t);try{await this.connection.peerConnection.addIceCandidate(t),Lt.log(`Added ICE candidate for:${this.connection.peer}`)}catch(e){this.connection.provider.emitError(vn.WebRTC,e),Lt.log("Failed to handleCandidate, ",e)}}_addTracksToConnection(t,e){if(Lt.log(`add tracks from stream ${t.id} to peer connection`),!e.addTrack)return Lt.error("Your browser does't support RTCPeerConnection#addTrack. Ignored.");t.getTracks().forEach(n=>{e.addTrack(n,t)})}_addStreamToMediaConnection(t,e){Lt.log(`add stream ${t.id} to media connection ${e.connectionId}`),e.addStream(t)}},of=class extends km.EventEmitter{emitError(t,e){Lt.error("Error:",e),this.emit("error",new Nm(`${t}`,e))}},Nm=class extends Error{constructor(t,e){typeof e=="string"?super(e):(super(),Object.assign(this,e)),this.type=t}},af=class extends of{get open(){return this._open}constructor(t,e,n){super(),this.peer=t,this.provider=e,this.options=n,this._open=!1,this.metadata=n.metadata}},cf=class i extends af{static#t=this.ID_PREFIX="mc_";get type(){return or.Media}get localStream(){return this._localStream}get remoteStream(){return this._remoteStream}constructor(t,e,n){super(t,e,n),this._localStream=this.options._stream,this.connectionId=this.options.connectionId||i.ID_PREFIX+oi.randomToken(),this._negotiator=new rf(this),this._localStream&&this._negotiator.startConnection({_stream:this._localStream,originator:!0})}_initializeDataChannel(t){this.dataChannel=t,this.dataChannel.onopen=()=>{Lt.log(`DC#${this.connectionId} dc connection success`),this.emit("willCloseOnRemote")},this.dataChannel.onclose=()=>{Lt.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}addStream(t){Lt.log("Receiving stream",t),this._remoteStream=t,super.emit("stream",t)}handleMessage(t){let e=t.type,n=t.payload;switch(t.type){case Vn.Answer:this._negotiator.handleSDP(e,n.sdp),this._open=!0;break;case Vn.Candidate:this._negotiator.handleCandidate(n.candidate);break;default:Lt.warn(`Unrecognized message type:${e} from peer:${this.peer}`);break}}answer(t,e={}){if(this._localStream){Lt.warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");return}this._localStream=t,e&&e.sdpTransform&&(this.options.sdpTransform=e.sdpTransform),this._negotiator.startConnection({...this.options._payload,_stream:t});let n=this.provider._getMessages(this.connectionId);for(let s of n)this.handleMessage(s);this._open=!0}close(){this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this._localStream=null,this._remoteStream=null,this.provider&&(this.provider._removeConnection(this),this.provider=null),this.options&&this.options._stream&&(this.options._stream=null),this.open&&(this._open=!1,super.emit("close"))}},Um=class{constructor(t){this._options=t}_buildRequest(t){let e=this._options.secure?"https":"http",{host:n,port:s,path:r,key:o}=this._options,a=new URL(`${e}://${n}:${s}${r}${o}/${t}`);return a.searchParams.set("ts",`${Date.now()}${Math.random()}`),a.searchParams.set("version",Q_),fetch(a.href,{referrerPolicy:this._options.referrerPolicy})}async retrieveId(){try{let t=await this._buildRequest("id");if(t.status!==200)throw new Error(`Error. Status:${t.status}`);return t.text()}catch(t){Lt.error("Error retrieving ID",t);let e="";throw this._options.path==="/"&&this._options.host!==oi.CLOUD_HOST&&(e=" If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer."),new Error("Could not get an ID from the server."+e)}}async listAllPeers(){try{let t=await this._buildRequest("peers");if(t.status!==200){if(t.status===401){let e="";throw this._options.host===oi.CLOUD_HOST?e="It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.":e="You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.",new Error("It doesn't look like you have permission to list peers IDs. "+e)}throw new Error(`Error. Status:${t.status}`)}return t.json()}catch(t){throw Lt.error("Error retrieving list peers",t),new Error("Could not get list peers from the server."+t)}}},lf=class i extends af{static#t=this.ID_PREFIX="dc_";static#e=this.MAX_BUFFERED_AMOUNT=8388608;get type(){return or.Data}constructor(t,e,n){super(t,e,n),this.connectionId=this.options.connectionId||i.ID_PREFIX+K_(),this.label=this.options.label||this.connectionId,this.reliable=!!this.options.reliable,this._negotiator=new rf(this),this._negotiator.startConnection(this.options._payload||{originator:!0,reliable:this.reliable})}_initializeDataChannel(t){this.dataChannel=t,this.dataChannel.onopen=()=>{Lt.log(`DC#${this.connectionId} dc connection success`),this._open=!0,this.emit("open")},this.dataChannel.onmessage=e=>{Lt.log(`DC#${this.connectionId} dc onmessage:`,e.data)},this.dataChannel.onclose=()=>{Lt.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}close(t){if(t?.flush){this.send({__peerData:{type:"close"}});return}this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this.provider&&(this.provider._removeConnection(this),this.provider=null),this.dataChannel&&(this.dataChannel.onopen=null,this.dataChannel.onmessage=null,this.dataChannel.onclose=null,this.dataChannel=null),this.open&&(this._open=!1,super.emit("close"))}send(t,e=!1){if(!this.open){this.emitError(Bm.NotOpenYet,"Connection is not open. You should listen for the `open` event before sending messages.");return}return this._send(t,e)}async handleMessage(t){let e=t.payload;switch(t.type){case Vn.Answer:await this._negotiator.handleSDP(t.type,e.sdp);break;case Vn.Candidate:await this._negotiator.handleCandidate(e.candidate);break;default:Lt.warn("Unrecognized message type:",t.type,"from peer:",this.peer);break}}},Oc=class extends lf{get bufferSize(){return this._bufferSize}_initializeDataChannel(t){super._initializeDataChannel(t),this.dataChannel.binaryType="arraybuffer",this.dataChannel.addEventListener("message",e=>this._handleDataMessage(e))}_bufferedSend(t){(this._buffering||!this._trySend(t))&&(this._buffer.push(t),this._bufferSize=this._buffer.length)}_trySend(t){if(!this.open)return!1;if(this.dataChannel.bufferedAmount>lf.MAX_BUFFERED_AMOUNT)return this._buffering=!0,setTimeout(()=>{this._buffering=!1,this._tryBuffer()},50),!1;try{this.dataChannel.send(t)}catch(e){return Lt.error(`DC#:${this.connectionId} Error when sending:`,e),this._buffering=!0,this.close(),!1}return!0}_tryBuffer(){if(!this.open||this._buffer.length===0)return;let t=this._buffer[0];this._trySend(t)&&(this._buffer.shift(),this._bufferSize=this._buffer.length,this._tryBuffer())}close(t){if(t?.flush){this.send({__peerData:{type:"close"}});return}this._buffer=[],this._bufferSize=0,super.close()}constructor(...t){super(...t),this._buffer=[],this._bufferSize=0,this._buffering=!1}},Uc=class extends Oc{close(t){super.close(t),this._chunkedData={}}constructor(t,e,n){super(t,e,n),this.chunker=new sf,this.serialization=hf.Binary,this._chunkedData={}}_handleDataMessage({data:t}){let e=Jp(t),n=e.__peerData;if(n){if(n.type==="close"){this.close();return}this._handleChunk(e);return}this.emit("data",e)}_handleChunk(t){let e=t.__peerData,n=this._chunkedData[e]||{data:[],count:0,total:t.total};if(n.data[t.n]=new Uint8Array(t.data),n.count++,this._chunkedData[e]=n,n.total===n.count){delete this._chunkedData[e];let s=HE(n.data);this._handleDataMessage({data:s})}}_send(t,e){let n=Kp(t);if(n instanceof Promise)return this._send_blob(n);if(!e&&n.byteLength>this.chunker.chunkedMTU){this._sendChunks(n);return}this._bufferedSend(n)}async _send_blob(t){let e=await t;if(e.byteLength>this.chunker.chunkedMTU){this._sendChunks(e);return}this._bufferedSend(e)}_sendChunks(t){let e=this.chunker.chunk(t);Lt.log(`DC#${this.connectionId} Try to send ${e.length} chunks...`);for(let n of e)this.send(n,!0)}},Fm=class extends Oc{_handleDataMessage({data:t}){super.emit("data",t)}_send(t,e){this._bufferedSend(t)}constructor(...t){super(...t),this.serialization=hf.None}},Om=class extends Oc{_handleDataMessage({data:t}){let e=this.parse(this.decoder.decode(t)),n=e.__peerData;if(n&&n.type==="close"){this.close();return}this.emit("data",e)}_send(t,e){let n=this.encoder.encode(this.stringify(t));if(n.byteLength>=oi.chunkedMTU){this.emitError(Bm.MessageToBig,"Message too big for JSON channel");return}this._bufferedSend(n)}constructor(...t){super(...t),this.serialization=hf.JSON,this.encoder=new TextEncoder,this.decoder=new TextDecoder,this.stringify=JSON.stringify,this.parse=JSON.parse}};var kc=class i extends of{static#t=this.DEFAULT_KEY="peerjs";get id(){return this._id}get options(){return this._options}get open(){return this._open}get socket(){return this._socket}get connections(){let t=Object.create(null);for(let[e,n]of this._connections)t[e]=n;return t}get destroyed(){return this._destroyed}get disconnected(){return this._disconnected}constructor(t,e){super(),this._serializers={raw:Fm,json:Om,binary:Uc,"binary-utf8":Uc,default:Uc},this._id=null,this._lastServerId=null,this._destroyed=!1,this._disconnected=!1,this._open=!1,this._connections=new Map,this._lostMessages=new Map;let n;if(t&&t.constructor==Object?e=t:t&&(n=t.toString()),e={debug:0,host:oi.CLOUD_HOST,port:oi.CLOUD_PORT,path:"/",key:i.DEFAULT_KEY,token:oi.randomToken(),config:oi.defaultConfig,referrerPolicy:"strict-origin-when-cross-origin",serializers:{},...e},this._options=e,this._serializers={...this._serializers,...this.options.serializers},this._options.host==="/"&&(this._options.host=window.location.hostname),this._options.path&&(this._options.path[0]!=="/"&&(this._options.path="/"+this._options.path),this._options.path[this._options.path.length-1]!=="/"&&(this._options.path+="/")),this._options.secure===void 0&&this._options.host!==oi.CLOUD_HOST?this._options.secure=oi.isSecure():this._options.host==oi.CLOUD_HOST&&(this._options.secure=!0),this._options.logFunction&&Lt.setLogFunction(this._options.logFunction),Lt.logLevel=this._options.debug||0,this._api=new Um(e),this._socket=this._createServerConnection(),!oi.supports.audioVideo&&!oi.supports.data){this._delayedAbort(vn.BrowserIncompatible,"The current browser does not support WebRTC");return}if(n&&!oi.validateId(n)){this._delayedAbort(vn.InvalidID,`ID "${n}" is invalid`);return}n?this._initialize(n):this._api.retrieveId().then(s=>this._initialize(s)).catch(s=>this._abort(vn.ServerError,s))}_createServerConnection(){let t=new Dm(this._options.secure,this._options.host,this._options.port,this._options.path,this._options.key,this._options.pingInterval);return t.on(rr.Message,e=>{this._handleMessage(e)}),t.on(rr.Error,e=>{this._abort(vn.SocketError,e)}),t.on(rr.Disconnected,()=>{this.disconnected||(this.emitError(vn.Network,"Lost connection to server."),this.disconnect())}),t.on(rr.Close,()=>{this.disconnected||this._abort(vn.SocketClosed,"Underlying socket is already closed.")}),t}_initialize(t){this._id=t,this.socket.start(t,this._options.token)}_handleMessage(t){let e=t.type,n=t.payload,s=t.src;switch(e){case Vn.Open:this._lastServerId=this.id,this._open=!0,this.emit("open",this.id);break;case Vn.Error:this._abort(vn.ServerError,n.msg);break;case Vn.IdTaken:this._abort(vn.UnavailableID,`ID "${this.id}" is taken`);break;case Vn.InvalidKey:this._abort(vn.InvalidKey,`API KEY "${this._options.key}" is invalid`);break;case Vn.Leave:Lt.log(`Received leave message from ${s}`),this._cleanupPeer(s),this._connections.delete(s);break;case Vn.Expire:this.emitError(vn.PeerUnavailable,`Could not connect to peer ${s}`);break;case Vn.Offer:{let r=n.connectionId,o=this.getConnection(s,r);if(o&&(o.close(),Lt.warn(`Offer received for existing Connection ID:${r}`)),n.type===or.Media){let c=new cf(s,this,{connectionId:r,_payload:n,metadata:n.metadata});o=c,this._addConnection(s,o),this.emit("call",c)}else if(n.type===or.Data){let c=new this._serializers[n.serialization](s,this,{connectionId:r,_payload:n,metadata:n.metadata,label:n.label,serialization:n.serialization,reliable:n.reliable});o=c,this._addConnection(s,o),this.emit("connection",c)}else{Lt.warn(`Received malformed connection type:${n.type}`);return}let a=this._getMessages(r);for(let c of a)o.handleMessage(c);break}default:{if(!n){Lt.warn(`You received a malformed message from ${s} of type ${e}`);return}let r=n.connectionId,o=this.getConnection(s,r);o&&o.peerConnection?o.handleMessage(t):r?this._storeMessage(r,t):Lt.warn("You received an unrecognized message:",t);break}}}_storeMessage(t,e){this._lostMessages.has(t)||this._lostMessages.set(t,[]),this._lostMessages.get(t).push(e)}_getMessages(t){let e=this._lostMessages.get(t);return e?(this._lostMessages.delete(t),e):[]}connect(t,e={}){if(e={serialization:"default",...e},this.disconnected){Lt.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available."),this.emitError(vn.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}let n=new this._serializers[e.serialization](t,this,e);return this._addConnection(t,n),n}call(t,e,n={}){if(this.disconnected){Lt.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect."),this.emitError(vn.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}if(!e){Lt.error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");return}let s=new cf(t,this,{...n,_stream:e});return this._addConnection(t,s),s}_addConnection(t,e){Lt.log(`add connection ${e.type}:${e.connectionId} to peerId:${t}`),this._connections.has(t)||this._connections.set(t,[]),this._connections.get(t).push(e)}_removeConnection(t){let e=this._connections.get(t.peer);if(e){let n=e.indexOf(t);n!==-1&&e.splice(n,1)}this._lostMessages.delete(t.connectionId)}getConnection(t,e){let n=this._connections.get(t);if(!n)return null;for(let s of n)if(s.connectionId===e)return s;return null}_delayedAbort(t,e){setTimeout(()=>{this._abort(t,e)},0)}_abort(t,e){Lt.error("Aborting!"),this.emitError(t,e),this._lastServerId?this.disconnect():this.destroy()}destroy(){this.destroyed||(Lt.log(`Destroy peer with ID:${this.id}`),this.disconnect(),this._cleanup(),this._destroyed=!0,this.emit("close"))}_cleanup(){for(let t of this._connections.keys())this._cleanupPeer(t),this._connections.delete(t);this.socket.removeAllListeners()}_cleanupPeer(t){let e=this._connections.get(t);if(e)for(let n of e)n.close()}disconnect(){if(this.disconnected)return;let t=this.id;Lt.log(`Disconnect peer with ID:${t}`),this._disconnected=!0,this._open=!1,this.socket.close(),this._lastServerId=t,this._id=null,this.emit("disconnected",t)}reconnect(){if(this.disconnected&&!this.destroyed)Lt.log(`Attempting reconnection to server with ID ${this._lastServerId}`),this._disconnected=!1,this._initialize(this._lastServerId);else{if(this.destroyed)throw new Error("This peer cannot reconnect to the server. It has already been destroyed.");if(!this.disconnected&&!this.open)Lt.error("In a hurry? We're still trying to make the initial connection!");else throw new Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`)}}listAllPeers(t=e=>{}){this._api.listAllPeers().then(e=>t(e)).catch(e=>this._abort(vn.ServerError,e))}};var Fr=8,Ls=36,tx=2,YE="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",Vm=4,$E=40,ex=20,Hm=240,nx={iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun.cloudflare.com:3478"]}]},Ge=()=>performance.now()/1e3,uf=i=>new Promise(t=>setTimeout(t,i*1e3)),zm=i=>[...crypto.getRandomValues(new Uint8Array(i))].map(t=>YE[t&31]).join(""),Is=(i,t)=>`onewaytrip-${i}-${t}`,Br=i=>String(i||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6),Gm=i=>(typeof i=="string"?i:"").normalize("NFC").replace(/[^\p{L}\p{N} ._'!?-]/gu,""),kr=i=>Gm(i).replace(/\s+/g," ").trim().slice(0,12)||"Pilot",us=(i,t,e,n=t)=>Number.isFinite(i)?Math.max(t,Math.min(e,i)):n,Bc=i=>(i=Co[i]||i,Ks.some(t=>t.id===i)?i:"standard"),ff=i=>Fe.some(t=>t.id===i)?i:Fe[0].id,zc=i=>typeof i=="string"&&/^[A-Z0-9]{12}$/.test(i);function ZE(i){if(!i||typeof i!="object"||!Array.isArray(i.members)||!Array.isArray(i.fins)||!["lobby","load","race","done"].includes(i.phase)||!zc(i.host))return null;let t=new Set,e=i.members.slice(0,Fr).filter(s=>s&&zc(s.pid)&&Number.isInteger(s.slot)&&s.slot>=0&&s.slot<Fr&&!t.has(s.slot)&&t.add(s.slot)).map(s=>({pid:s.pid,slot:s.slot,n:us(s.n,0,1e6),name:kr(s.name),skin:Bc(s.skin),racing:!!s.racing,ready:!!s.ready,ran:!!s.ran,away:!!s.away,wins:us(s.wins,0,999)})),n=i.fins.slice(0,Fr*2).filter(s=>s&&zc(s.pid)).map(s=>({pid:s.pid,slot:us(s.slot,0,Fr-1)|0,name:kr(s.name),t:us(s.t,0,999),style:us(s.style,0,99999)}));return{code:Br(i.code),epoch:us(i.epoch,0,Vm-1)|0,host:i.host,phase:i.phase,level:ff(i.level),race:us(i.race,0,1e6)|0,t0:us(i.t0,-1e9,1e9,0),over:us(i.over,0,1e9,0),members:e,fins:n}}var df=class{constructor(t,e){this.conn=t,this.net=e,this.last=Ge(),this.dead=!1,this.count=this.since=this.tail=0;try{let n=this.f=t.peerConnection.createDataChannel("fast",{negotiated:!0,id:100,ordered:!1,maxRetransmits:0});n.binaryType="arraybuffer",n.onmessage=s=>{s.data instanceof ArrayBuffer&&this.ok(s.data.byteLength,400)&&this.onfast?.(s.data)}}catch{this.f=null}t.on("data",n=>{if(typeof n!="string"||!this.ok(n.length,12e3))return;let s;try{s=JSON.parse(n)}catch{return}s&&typeof s=="object"&&this.onmsg?.(s)}),t.on("close",()=>this.close()),t.on("error",()=>this.close()),t.peerConnection.addEventListener("connectionstatechange",()=>{["failed","closed"].includes(t.peerConnection?.connectionState)&&this.close()})}ok(t,e){if(this.dead)return!1;let n=Ge();return this.last=n,n-this.since>1&&(this.since=n,this.count=0),t<=e&&++this.count<300}send(t){if(this.dead)return;let e=JSON.stringify(t),n=this.net,s=()=>{try{this.conn.open&&this.conn.send(e)}catch{}};if(!n.lag)return s();this.tail=Math.max(this.tail+.002,Ge()+n.lag*(1+Math.random()*.3)+(Math.random()<n.loss?n.lag*2:0)),setTimeout(s,(this.tail-Ge())*1e3)}fast(t){if(this.dead)return;let e=this.net,n=()=>{try{this.f?.readyState==="open"&&this.f.bufferedAmount<2e4&&this.f.send(t)}catch{}};e.lag?Math.random()>=e.loss&&setTimeout(n,e.lag*(1+Math.random()*.3)*1e3):n()}close(){if(!this.dead){this.dead=!0;try{this.f?.close(),this.conn.close()}catch{}this.onclose?.()}}},Or={get:i=>{try{return sessionStorage.getItem("owt."+i)||""}catch{return""}},set:(i,t)=>{try{sessionStorage.setItem("owt."+i,t)}catch{}}},pf=class{constructor(t){this.on=t,this.pid=zc(Or.get("pid"))?Or.get("pid"):zm(12),Or.set("pid",this.pid),this.R=null,this.lag=this.loss=0,this.job=0,this.reset(),setInterval(()=>this.tick(),250),addEventListener("pagehide",()=>this.bye(!0))}reset(){this.job++,this.up?.close();for(let t of[...this.links?.values()||[]])t.close();this.peer?.destroy(),this.peer=this.up=null,this.links=new Map,this.R=null,this.offset=0,this.pings=[],this.pingT=0,this.latest=new Map,this.flushT=0,this.flushing=0,this.away={},this.hitT={},this.active={},this.tickT=Ge()}now(){return Ge()+this.offset}get isHost(){return!!this.R&&this.R.host===this.pid}get self(){return this.R?.members.find(t=>t.pid===this.pid)}get rtt(){return this.pings.length?Math.min(...this.pings.map(t=>t.rtt)):0}open(t){return new Promise((e,n)=>{let s=t?new kc(t,{config:nx,debug:0}):new kc({config:nx,debug:0}),r=!1,o=setTimeout(()=>a("service"),9e3),a=c=>{r||(r=!0,clearTimeout(o),s.destroy(),n(new Error(c)))};s.on("open",()=>{r||(r=!0,clearTimeout(o),e(s))}),s.on("error",c=>{c.type==="unavailable-id"?a("taken"):c.type==="browser-incompatible"?a("browser"):c.type!=="peer-unavailable"&&a("service")}),s.on("disconnected",()=>{r&&setTimeout(()=>{if(!s.destroyed&&s.disconnected)try{s.reconnect()}catch{}},2500)})})}async seek(t,e,n){let s=this.job,r=[],o=new Set,a=e.flat(),c=!1,l=null,h=p=>{if(p.type==="peer-unavailable")for(let x of a)p.message.includes(x)&&o.add(x)};t.on("error",h);let u=p=>{let x=t.connect(p,{serialization:"raw",reliable:!0});x&&(r.push(x),x.on("open",()=>{l||=x}))};e[0].forEach(u);let f=Ge(),d=!e[1];for(;!l&&Ge()-f<n&&s===this.job&&(await uf(.05),r.some(p=>p.peerConnection?.remoteDescription)&&(c=!0),!d&&!c&&Ge()-f>1.3&&(d=!0,e[1].forEach(u)),!(d&&!c&&o.size>=a.length)););t.off("error",h);for(let p of r)p!==l&&p.close();if(s!==this.job)throw l?.close(),new Error("stopped");if(!l)throw new Error(c?"blocked":"nobody");return new df(l,this)}async create(t,e,n,s){this.reset();let r=this.job;for(let o=0;;o++){let a=s||zm(6),c;try{c=await this.open(Is(a,0))}catch(l){if(l.message!=="taken"||o>2)throw l;if(s&&await uf(1.5),r!==this.job)throw new Error("stopped");continue}if(r!==this.job)throw c.destroy(),new Error("stopped");return this.host(c,{code:a,epoch:0,host:this.pid,phase:"lobby",level:ff(n),race:0,t0:0,over:0,fins:[],members:[{pid:this.pid,slot:0,n:0,name:kr(t),skin:Bc(e),racing:!1,ready:!1,away:!1,wins:0}]}),this.R}}async join(t,e,n){this.reset();let s=this.job;if(this.hello={name:kr(e),skin:Bc(n)},t=Br(t),t.length!==6)throw new Error("code");let r=await this.open();if(s!==this.job)throw r.destroy(),new Error("stopped");this.peer=r;for(let o=0;;o++){try{return await this.enter(await this.seek(r,[[Is(t,0)],[1,2,3].map(a=>Is(t,a))],14))}catch(a){if(s!==this.job)throw new Error("stopped");if(a.message!=="again"||o>3)throw this.reset(),a}if(o===2?(this.pid=zm(12),Or.set("pid",this.pid)):await uf(1.2),s!==this.job)throw new Error("stopped")}}enter(t){return new Promise((e,n)=>{let s=this.job,r=!1,o=setTimeout(()=>{r||t.close()},6e3);t.onclose=()=>{clearTimeout(o),r?this.up===t&&(this.up=null,s===this.job&&this.lost(!1)):n(new Error("blocked"))},t.onmsg=a=>{if(a.k==="no"&&!r)clearTimeout(o),t.onclose=null,t.close(),n(new Error(["full","version","again"].includes(a.why)?a.why:"blocked"));else if(a.k==="q")this.pong(a);else if(a.k==="room"){let c=ZE(a.R);if(!c||!c.members.some(l=>l.pid===this.pid))return;if(!r){if(s!==this.job)return t.close();r=!0,clearTimeout(o),this.up=t,Number.isFinite(a.now)&&!this.R&&(this.offset=a.now-Ge()),this.pings=[],this.pingT=0}this.set(c),e(c)}else if(r)a.k==="hit"?this.on.hit(a):a.k==="bye"&&this.up===t&&(this.up=null,t.onclose=null,t.close(),this.lost(!0));else return},t.onfast=a=>{let c=new DataView(a);if(!(!r||c.byteLength<2||(c.byteLength-2)%Ls||c.getUint8(0)!==1||c.getUint8(1)!==(this.R.race&255)))for(let l=2;l<c.byteLength;l+=Ls)c.getUint8(l)<Fr&&this.on.snap(c.getUint8(l),new DataView(a,l,Ls))},t.send({k:"hello",v:tx,pid:this.pid,...this.hello})})}set(t){let e=this.R;this.R=t,this.news(e,t),this.on.room(t,e)}news(t,e){if(t){for(let n of e.members)!t.members.some(s=>s.pid===n.pid)&&n.pid!==this.pid&&this.on.note(`${n.name} is here`);for(let n of t.members)e.members.some(s=>s.pid===n.pid)||this.on.note(`${n.name} left`);t.host!==e.host&&e.host===this.pid&&this.on.note("You run the room now")}}async lost(t){let e=++this.job,n=this.R,s=(n.epoch+1)%Vm,r=n.members.filter(u=>u.pid!==n.host).sort((u,f)=>u.n-f.n),o=r.findIndex(u=>u.pid===this.pid),a=Ge()+(t?0:3.5)+o*9,c=this.self,l=()=>e!==this.job;this.on.wait("Reconnecting"),this.hello={name:c.name,skin:c.skin};let h=async()=>{if(this.peer&&!this.peer.destroyed&&!this.peer.disconnected)return;this.peer?.destroy(),this.peer=null;let u=await this.open();if(l())throw u.destroy(),new Error("stopped");this.peer=u};for(;Ge()<a&&!l();)try{return await h(),await this.enter(await this.seek(this.peer,[t?[Is(n.code,s)]:[Is(n.code,s),Is(n.code,n.epoch)]],Math.max(.5,Math.min(7,a-Ge())))),this.on.wait("")}catch(u){if(l())return;if(u.message==="full")return this.fail("The room is full.");await uf(.4)}if(!l()){try{let u=await this.open(Is(n.code,s));if(l())return u.destroy();this.peer?.destroy();let f=structuredClone(this.R);return f.members=f.members.filter(d=>d.pid!==n.host),f.host=this.pid,f.epoch=s,this.on.wait(""),this.host(u,f)}catch(u){if(l())return;if(u.message==="taken")try{return await h(),await this.enter(await this.seek(this.peer,[[Is(n.code,s)]],9)),this.on.wait("")}catch{if(l())return}}this.fail("Connection lost. You are out of the room.")}}fail(t){this.reset(),this.on.wait(""),this.on.down(t)}host(t,e){this.peer=t;let n=Ge();this.links=new Map,this.away={};for(let s of e.members)s.pid!==this.pid&&(this.away[s.pid]=n,s.away=!0);this.tickT=this.loadT=this.raceT=n,this.active={},t.on("connection",s=>this.accept(s)),this.set(e)}accept(t){if(this.links.size>=Fr+6||t.serialization!=="raw")return t.close();t.on("open",()=>{let e=new df(t,this);this.links.set(e,e);let n=setTimeout(()=>{e.pid||e.close()},8e3),s=r=>{e.send({k:"no",why:r}),setTimeout(()=>e.close(),600)};e.onclose=()=>{clearTimeout(n),this.links.delete(e);let r=e.pid&&this.R?.members.find(o=>o.pid===e.pid);r&&this.isHost&&(r.away=!0,this.away[r.pid]=Ge(),this.push())},e.onmsg=r=>{if(!this.isHost)return;if(!e.pid)return this.greet(e,r,s);if(r.k==="p")return e.send({k:"q",t:r.t,h:this.now()});if(r.k==="bye"&&r.soft)return e.close();if(r.k==="bye")return e.pid=null,this.drop(e.slot),e.close();let o=this.R.members.find(a=>a.pid===e.pid);o&&this.act(o,r)},e.onfast=r=>{if(!e.pid||!this.isHost||r.byteLength!==Ls+2)return;let o=new DataView(r);if(o.getUint8(0)!==1||o.getUint8(1)!==(this.R.race&255))return;let a=r.slice(2),c=new DataView(a);c.setUint8(0,e.slot),this.relay(e.slot,a),this.on.snap(e.slot,c)}})}greet(t,e,n){if(e.k!=="hello")return;if(e.v!==tx)return n("version");if(!zc(e.pid)||e.pid===this.pid)return n("again");let s=this.R,r=structuredClone(s),o=[...this.links.values()].find(c=>c.pid===e.pid),a=s.members.find(c=>c.pid===e.pid);if(o){if(Ge()-o.last<2.5)return n("again");o.pid=null,o.close()}if(a)a.away=!1;else{let c=new Set(s.members.map(h=>h.slot));if(c.size>=Fr)return n("full");let l=0;for(;c.has(l);)l++;a={pid:e.pid,slot:l,n:Math.max(...s.members.map(h=>h.n))+1,name:this.unique(kr(e.name)),skin:Bc(e.skin),racing:!1,ready:!1,away:!1,wins:0},s.members.push(a)}t.pid=a.pid,t.slot=a.slot,delete this.away[a.pid],this.news(r,s),this.push()}unique(t){let e=n=>this.R.members.some(s=>s.name===n);if(!e(t))return t;for(let n=2;;n++)if(!e(`${t.slice(0,10)} ${n}`))return`${t.slice(0,10)} ${n}`}drop(t){let e=this.R,n=structuredClone(e);e.members=e.members.filter(s=>s.slot!==t),this.news(n,e),this.check(),this.push()}push(){if(this.isHost){for(let t of this.links.values())t.pid&&t.send({k:"room",R:this.R,now:this.now()});this.on.room(this.R,this.R)}}act(t,e){let n=this.R;if(e.k==="ready"&&e.race===n.race&&n.phase==="load"&&!t.ready)t.ready=!0,this.check(),this.push();else if(e.k==="fin"&&e.race===n.race&&n.phase==="race"&&t.racing&&Number.isFinite(e.t)&&Number.isFinite(e.style)&&!n.fins.some(s=>s.pid===t.pid)){if(e.t<4||e.t>this.now()-n.t0+1.5)return;n.fins.length||(n.over=this.now()+$E),n.fins.push({pid:t.pid,slot:t.slot,name:t.name,t:Math.floor(e.t*100)/100,style:us(Math.round(e.style),0,99999)}),n.fins.sort((s,r)=>s.t-r.t),this.check(),this.push()}else if(e.k==="skin"&&t.skin!==e.skin)t.skin=Bc(e.skin),this.push();else if(e.k==="hit"&&n.phase==="race"&&Number.isInteger(e.to)&&Array.isArray(e.n)&&Number.isFinite(e.j)&&!(Ge()-this.hitT[t.slot]<.1)){this.hitT[t.slot]=Ge();let s={k:"hit",from:t.slot,to:e.to,n:e.n.slice(0,3),j:e.j};for(let r of this.links.values())r.pid&&r.pid!==t.pid&&r.send(s);t.pid!==this.pid&&this.on.hit(s)}}tell(t){this.R&&(this.isHost?this.act(this.self,t):this.up?.send(t))}check(){let t=this.R,e=t.members.filter(n=>n.racing);if(t.phase==="load"&&(e.every(n=>n.ready||n.away)||Ge()-this.loadT>12))return t.phase="race",t.t0=this.now()+4,t.over=0,this.raceT=Ge()+4,this.active={},!0;if(t.phase==="race"&&(e.every(n=>t.fins.some(s=>s.pid===n.pid))||t.over&&this.now()>t.over||this.now()>t.t0+Hm)){t.phase="done";let n=e.length>1&&t.members.find(s=>s.pid===t.fins[0]?.pid);n&&n.wins++;for(let s of t.members)s.ran=s.racing,s.racing=s.ready=!1;return!0}return!1}end(){!this.isHost||this.R.phase!=="race"||(this.R.over=this.now()-1,this.check(),this.push())}idle(){let t=this.R;if(t.phase!=="race"||t.fins.length)return;let e=Ge(),n=t.members.every(s=>!s.racing||e-(this.active[s.slot]??this.raceT)>ex);if(n&&!t.over)t.over=this.now()+ex;else if(!n&&t.over)t.over=0;else return;this.push()}start(t){let e=this.R;if(!(!this.isHost||e.phase==="load"||e.phase==="race")){Object.assign(e,{phase:"load",level:ff(t),race:e.race+1,t0:0,over:0,fins:[]});for(let n of e.members)n.racing=!n.away,n.ready=!1;this.latest.clear(),this.loadT=Ge(),this.push()}}pick(t){this.isHost&&(this.R.phase==="lobby"||this.R.phase==="done")&&(this.R.level=ff(t),this.push())}snap(t){this.R&&(this.isHost?this.relay(this.self.slot,t.slice(2)):this.up?.fast(t.slice(0)))}relay(t,e){e.byteLength===Ls&&new DataView(e).getUint8(1)&4&&(this.active[t]=Ge()),this.latest.set(t,e);let n=Ge()-this.flushT;n>.024?this.flush():this.flushing||(this.flushing=setTimeout(()=>this.flush(),(.024-n)*1e3))}flush(){if(clearTimeout(this.flushing),this.flushing=0,this.flushT=Ge(),!!this.R){for(let t of this.links.values()){let e=[...this.latest].filter(([s])=>s!==t.slot);if(!t.pid||!e.length)continue;let n=new Uint8Array(2+e.length*Ls);n[0]=1,n[1]=this.R.race&255,e.forEach(([,s],r)=>n.set(new Uint8Array(s),2+r*Ls)),t.fast(n.buffer)}this.latest.clear()}}pong(t){let e=Ge();if(!Number.isFinite(t.t)||!Number.isFinite(t.h)||t.t>e||e-t.t>5)return;let n=e-t.t;this.pings.push({rtt:n,off:t.h+n/2-e}),this.pings.length>12&&this.pings.shift(),this.offset=this.pings.reduce((s,r)=>r.rtt<s.rtt?r:s).off}tick(){let t=Ge(),e=t-this.tickT;if(this.tickT=t,!!this.R&&(this.up&&(t-this.pingT>(this.pings.length<6?.2:1)&&(this.pingT=t,this.up.send({k:"p",t})),e>3&&(this.up.last=Math.max(this.up.last,t-5)),t-this.up.last>7&&this.up.close()),!!this.isHost)){if(e>7&&this.R.members.length>1)return void this.wake();for(let n of[...this.links.values()])t-n.last>7&&n.close();for(let n in this.away){let s=this.R.members.find(r=>r.pid===n);t-this.away[n]<=(s?.racing?20:10)||(delete this.away[n],s&&this.drop(s.slot))}this.check()&&this.push(),this.idle()}}async wake(){let t=this.R,e=this.self,n=++this.job,s,r=!1;this.hello={name:e.name,skin:e.skin},this.on.wait("Reconnecting");try{s=await this.open();let o=await this.seek(s,[[Is(t.code,(t.epoch+1)%Vm)]],6);r=!0;for(let a of[...this.links.values()])a.onclose=null,a.close();this.links=new Map,this.peer.destroy(),this.peer=s,await this.enter(o),this.on.wait("")}catch{if(n!==this.job)return;if(r)return this.fail("Connection lost. You are out of the room.");s?.destroy(),this.on.wait("")}}bye(t){if(this.R)if(this.isHost)for(let e of this.links.values())e.send({k:"bye"});else this.up?.send(t?{k:"bye",soft:1}:{k:"bye"})}leave(){this.bye();let{up:t,links:e,peer:n}=this;t&&(t.onclose=null);for(let s of e.values())s.onclose=null;this.up=this.peer=null,this.links=new Map,this.reset(),setTimeout(()=>{t?.close();for(let s of e.values())s.close();n?.destroy()},400+this.lag*1500)}},Vc={service:"The connection service does not answer. Playing alone still works.",nobody:"No room with that code. Check it with your friend.",code:"A room code has six letters and numbers.",full:"That room is full. Eight is the limit.",version:"You and your friend have different versions. Reload the page, both of you.",again:"Still leaving the room from before. Try again in a moment.",browser:"This browser cannot connect to other players.",blocked:"Found the room, but your two networks do not let you connect directly. School, guest and some mobile networks do that. Try another network."};var Wm=2.4,mf=1.45,JE=5,KE=new R(0,-1,0),Xm=new WeakMap;function jE(i,t){if(Xm.has(i))return Xm.get(i);let e=t.start,n=new R(Math.cos(e.yaw),0,-Math.sin(e.yaw)),s=new R(Math.sin(e.yaw),0,Math.cos(e.yaw)),r=new R(...e.p),o=[],a=[],c=h=>{let u=i.ray(h.clone().setY(r.y+1.5),KE,60);return u&&u.normal.y>.9&&u.mat!==JE?u.point.y:null},l=c(r)??r.y-mf;for(let h=-3;h<=5;h++)for(let u=-5;u<=5;u++)o.push({x:u-.5,b:h,d:Math.abs(u-.5)+(h<0?1.5-h*2:h*1.6)});o.sort((h,u)=>h.d-u.d||h.x-u.x);for(let h of[.6,4])for(let u of o){if(a.length===8)break;let f=r.clone().addScaledVector(n,u.x*Wm).addScaledVector(s,u.b*Wm),d=c(f);if(d===null||Math.abs(d-l)>h||(f.y=d+mf,a.some(m=>m.distanceTo(f)<Wm-.1)||i.closest(f,.8)||i.closest(f.clone().setY(f.y+1),.8)||i.ray(f,new R(0,1,0),12)))continue;let p=f.clone().sub(r),x=p.length();x>.1&&i.ray(r.clone().setY(l+mf+.4),p.setY(0).normalize(),x)||a.push(f)}for(;a.length<8;)a.push(r.clone().setY(l+mf));return Xm.set(i,a),a}var qm=(i,t,e)=>({...t.start,p:jE(i,t)[e].toArray()});var Hc=new R,Zo=new R,ix=new R,sx=1/60,QE=.4;function rx(i,t,e,n,s){if(e=Math.max(0,Math.min(QE,e)),n.copy(i.p),Hc.copy(i.nose),i.landed)return s?.copy(Hc),n;Zo.copy(i.v);let r=i.turn.length();r>.05&&ix.copy(i.turn).divideScalar(r);for(let o=0;o<e;o+=sx){let a=Math.min(sx,e-o);r>.05&&o<.15&&Hc.applyAxisAngle(ix,r*a),i.on&&Zo.addScaledVector(Hc,t.thrust*a),Zo.y-=t.gravity*a,Zo.multiplyScalar(1-t.drag*Zo.length()*a),n.addScaledVector(Zo,a)}return s?.copy(Hc),n}var zt=i=>document.getElementById(i),We=(i=0,t=0,e=0)=>new R(i,t,e),yf=We(0,1,0),LI=We(),In=(i,t,e)=>Math.max(t,Math.min(e,i)),Ym=(i,t)=>i+Math.random()*(t-i),Gc=["#ffe21a","#57c7ff","#ff7a5c","#8be06a","#e59bff","#ffb04a","#6ff0d8","#ff9ec4"],tw={ready:0,fly:1,dead:2,done:3,watch:3},ew=.65,nw=5,ox=22,ax=260,iw=1.15,_f=2.5,sw=1.3,rw=.05,ow=.02,nn=We(),Ai=We(),fs=We(),Ds=We(),gf=We(),zr=We(),aw=We(),cw=We(),An=(i,t,e)=>{let n=document.createElement(i);return t&&(n.className=t),e!==void 0&&(n.textContent=e),n};function lw(i,t,e,n,s){let r=fs.copy(i).sub(e),o=t.dot(n),a=t.dot(r),c=n.dot(r),l=1-o*o,h=l>1e-4?In((o*c-a)/l,-1,1):0,u=In(o*h+c,-1,1);return h=In(o*u-a,-1,1),s.copy(r).addScaledVector(t,h).addScaledVector(n,-u),s.length()}var $m=class{constructor(t,e){this.c=t,this.pid=e.pid,this.slot=e.slot,this.skin=e.skin,this.p=We(),this.v=We(),this.turn=We(),this.nose=We(0,1,0),this.ahead=We(0,1,0),this.pos=We(),this.prev=We(),this.dir=We(0,1,0),this.err=We(),this.push=We(),this.tail=We(),this.lastTail=We(),this.t=-1e9,this.seen=-1e9,this.state=0,this.flags=0,this.em=0,this.prog=this.rate=0,this.hitT=this.passT=this.inside=-9,this.shown=!1,this.near=1e9;let n=()=>In(1-this.near/45,0,1);this.m=new Ao(t.gfx.scene,{cue:(r,o)=>{let a=n();a>.05&&t.snd.play(r,o*(t.GAIN[r]||1)*a*a,1,t.pan(this.pos))},puff:(r,o)=>t.fx.cig(r,o),aim:()=>dc(t.level.world,this.pos,this.v,this.v),bang:r=>t.far("crash",r,.45,()=>t.fx.boom(r,!1,r.y))}),this.m.setSkin(e.skin);let s=new Ye(new Fi(.4,.4,.2,this.m.skin.sides||12),new ni({color:Gc[e.slot],emissive:Gc[e.slot],emissiveIntensity:.35}));s.position.y=.62,this.m.body.add(s),this.tag=An("div","tag px",e.name),this.tag.style.color=Gc[e.slot],zt("tags").append(this.tag)}place(t){for(let e of[this.p,this.pos,this.prev])e.set(...t.p);for(let e of[this.nose,this.ahead,this.dir])e.copy(yf)}read(t,e,n){let s=t.getFloat32(4),r=t.getFloat32(8),o=t.getFloat32(12),a=t.getFloat32(16);if(![s,r,o,a].every(Number.isFinite)||Math.abs(r)+Math.abs(o)+Math.abs(a)>9e3||s<=this.t||s>e+1)return;let c=s-this.t,l=t.getUint8(1),h=l&3,u=this.state;nn.set(t.getInt16(20),t.getInt16(22),t.getInt16(24)).multiplyScalar(.01),nn.clampLength(0,ax);let f=u===1&&this.shown;f&&(Ai.copy(nn),Ds.copy(this.guess(e,gf)).add(this.err),nn.copy(Ai)),this.p.set(r,o,a),this.v.copy(nn),nn.set(t.getInt8(26),t.getInt8(27),t.getInt8(28)),nn.lengthSq()>100&&this.nose.copy(nn).normalize(),this.turn.set(t.getInt8(32),t.getInt8(33),t.getInt8(34)).multiplyScalar(.04),this.t=s,this.seen=n,this.flags=l,this.state=h;let d=t.getUint16(30)/20,p=(d-this.prog)/c;this.rate=c<.5&&h===1&&u===1&&Math.abs(p)<ax?this.rate+(p-this.rate)*.4:0,this.prog=d,this.guess(e,gf),f&&this.err.copy(Ds).sub(gf),(!f||h!==1||this.err.length()>14+this.v.length()*.1)&&(this.err.set(0,0,0),this.prev.copy(gf),this.jump=!0),u===1&&h===2&&this.c.far("crash",this.p,.75,()=>{this.m.stop(),this.c.fx.boom(this.p,!1,this.p.y-6)}),u!==3&&h===3&&u&&this.c.far("boom",this.p,.7,()=>this.c.fx.boom(this.p,!0,this.p.y-1.2));let x=t.getUint8(2);if(x!==this.em){this.em=x;let m=js[(x&15)-1];m?this.m.play(m.id):this.m.stop()}}get on(){return!!(this.flags&4)&&this.state===1}get landed(){return!!(this.flags&16)||this.state!==1}guess(t,e){rx(this,$e,t-this.t,e,this.ahead);let n=nn.copy(e).sub(this.p).length();if(n<.3)return e;let s=this.c.level.world.ray(this.p,nn.divideScalar(n),n+.5);if(s){let r=nn.copy(e).sub(s.point).dot(s.normal);r<.5&&e.addScaledVector(s.normal,.5-r)}return e}along(t){return this.prog+this.rate*In(t-this.t,0,.5)}get solid(){return this.shown&&this.state===1&&!(this.flags&32)}frame(t,e,n,s,r){let o=this.t>-1e8,a=n-this.seen<1;this.shown=this.state<2&&(o?a:e<1),this.near=this.pos.distanceTo(s.position),this.prev.copy(this.pos),o&&(this.push.multiplyScalar(Math.exp(-t*6)),this.err.multiplyScalar(Math.exp(-t*9)).addScaledVector(this.push,t),this.guess(e,this.pos).add(this.err)),this.jump&&(this.prev.copy(this.pos),this.lastTail.copy(this.pos),this.jump=!1),this.dir.lerp(this.ahead,1-Math.exp(-t*20)).normalize();let c=this.m;if(c.root.visible=this.shown&&!(this.flags&32&&e>_f&&r*9%1<.35),!this.shown)return;c.update(t,this.pos,this.dir,nn.setFromMatrixColumn(s.matrixWorld,0),r),c.root.updateMatrixWorld(),c.tail(this.tail);let l=this.on;l&&this.near<260&&this.c.fx.exhaust(this.lastTail,this.tail,this.dir,this.v,c.skin.flame||"fire",this.near>90?t*.5:t),this.lastTail.copy(this.tail),c.finMat.emissiveIntensity+=((l?1:0)-c.finMat.emissiveIntensity)*(1-Math.exp(-t*20))}name(t,e,n,s){let r=this.tag.style;if(!this.shown){r.display="none";return}nn.copy(this.pos).applyMatrix4(t.matrixWorldInverse);let o=-nn.z;if(nn.y+=1.5,nn.applyMatrix4(t.projectionMatrix),o<1.5||Math.abs(nn.x)>1.05||Math.abs(nn.y)>1.05){r.display="none";return}r.display="block",r.opacity=s?0:o>140?.6:1,r.transform=`translate(${Math.round((nn.x+1)/2*e)}px,${Math.round((1-nn.y)/2*n)}px) translate(-50%,-100%)`}gone(){this.m.stop(),this.tag.remove(),this.c.gfx.scene.remove(this.m.root),this.m.root.traverse(t=>{t.geometry?.dispose(),t.material?.map?.dispose(),t.material?.dispose?.()})}},xf=class{constructor(t){this.c=t,this.on=this.watching=!1,this.ghosts=new Map,this.race=this.even=0,this.busy="",this.err="",this.done=0,this.buf=new ArrayBuffer(Ls+2),t.far=(e,n,s,r)=>{let o=n.distanceTo(t.gfx.cam.position);o<320&&r?.();let a=In(1-o/150,0,1);a>.05&&t.snd.play(e,s*a*a,Ym(.94,1.05),t.pan(n))},this.net=new pf({room:e=>this.room(e),snap:(e,n)=>this.ghost(e)?.read(n,this.T,performance.now()/1e3),hit:e=>this.hit(e),note:e=>this.note(e),wait:e=>{this.waiting=e,this.note(e,e?1e9:.01)},down:e=>{this.stop(),this.err=e,t.menu("room"),this.fill()}}),this.wire(),setInterval(()=>this.board(),200)}get T(){return this.net.R?.t0&&this.net.R.phase!=="load"?this.net.now()-this.net.R.t0:-99}ghost(t){return this.on?this.ghosts.get(t):null}far(...t){this.c.far(...t)}note(t,e=2.6){let n=zt("note");n.textContent=t||this.waiting||"",clearTimeout(this.noteT),e<1e6&&(this.noteT=setTimeout(()=>{n.textContent=this.waiting||""},e*1e3))}room(t){let e=this.net.self;if(!e)return;let n=t.phase;if(document.body.classList.toggle("host",this.net.isHost),(n==="load"||n==="race")&&e.racing&&this.race!==t.race?this.enter(!1):this.on&&this.race===t.race&&(n==="load"&&this.loaded&&!e.ready&&this.net.tell({k:"ready",race:t.race}),n==="race"&&this.fin&&e.racing&&!t.fins.some(s=>s.pid===e.pid)&&this.net.tell({k:"fin",race:t.race,...this.fin}),n==="race"&&!e.racing&&!this.watching&&this.loaded&&this.watch()),this.on&&this.race!==t.race&&(this.stop(),this.show()),this.on&&(n==="done"||n==="lobby")&&!this.closing){this.closing=!0;let s=this.race;setTimeout(()=>{this.on&&this.race===s&&(this.stop(),this.show())},this.c.sim?.state==="done"?2300:1300)}this.on&&this.cast(),(n==="lobby"||n==="done")&&this.c.prefetch(t.level),this.fill()}async enter(t){let e=this.net.R,n=this.race=e.race,s=this.net.self;this.on=!0,this.watching=t,this.loaded=this.closing=!1,this.fin=null,this.safe=_f,this.last="ready",this.waits=!0,this.sentT=0,this.shotT=-9,this.count=9,this.follow1=this.yaw=null,this.tilt=0,this.look=We(),this.emo=null,this.seq=0,this.places=[],this.landT=0,this.dismiss(),this.label("Checkpoint"),document.body.classList.toggle("race",!0),document.body.classList.toggle("watch",t);try{await this.c.load(e.level,r=>({...r.meta,start:qm(r.world,r.meta,s.slot)}))}catch(r){r.message!=="stale"&&this.on&&this.race===n&&(this.leave(),this.err="Could not load that route.",this.c.menu("room"),this.fill());return}!this.on||this.race!==n||(this.loaded=!0,this.safe=Math.max(_f,this.T+_f),this.cast(),t||this.net.R.fins.some(r=>r.pid===this.net.pid)?this.watch():this.net.tell({k:"ready",race:n}))}cast(){if(!this.loaded||!this.net.R)return;let t=this.net.R.members.filter(n=>n.racing&&n.pid!==this.net.pid),e=this.c.level;for(let[n,s]of this.ghosts)t.some(r=>r.slot===n&&r.pid===s.pid)||(s.shown&&this.c.fx.puff(s.pos,14,6,1.6),s.gone(),this.ghosts.delete(n));for(let n of t)if(!this.ghosts.has(n.slot)){let s=new $m(this.c,n);s.place(qm(e.world,e.meta,n.slot)),this.ghosts.set(n.slot,s)}}dismiss(){for(let t of this.ghosts.values())t.gone();this.ghosts.clear()}label(t){for(let e of[zt("cRestart"),document.querySelector("#pause [data-go=restart]")])e.textContent=t,e.setAttribute("aria-label",t)}stop(){this.on=this.watching=!1,this.dismiss(),this.label("Restart"),document.body.classList.remove("race","watch"),this.c.sim&&(this.c.sim.state="watch",this.c.missile.stop())}show(){this.c.input.clear(),this.opened=performance.now(),this.fill(),this.c.show("room"),document.activeElement?.blur?.()}leave(){this.stop(),this.net.leave(),this.busy=this.err="",this.waiting="",this.note("",.01),this.url("")}clock(t){let e=this.c.sim,n=this.T;if(e.state==="watch")return e.time=Math.max(0,n),0;if(e.state==="done")return 0;if(e.state==="ready")if(n>=0&&this.loaded)e.launch();else return t;let s=n-e.time-this.c.acc;return Math.abs(s)>.3?(e.time=Math.max(0,e.time+s),t):Math.max(0,t+In(s,-t,t)*.15)}frame(t,e){let n=this.c.sim,s=this.T,r=performance.now()/1e3,o=this.c.gfx.cam;if(n.state==="ready"){let u=Math.ceil(-s);this.c.msg(u>20?"WAITING FOR THE OTHERS":u>3?"GET READY":String(u),.2),u<this.count&&(u<=3&&this.c.snd.play("click",.35,u===1?.8:.7),this.count=u)}n.state==="fly"&&this.last==="dead"&&(this.waits=!0),this.last=n.state,n.state==="fly"&&this.waits&&(n.landed?this.safe=Math.max(this.safe,s+sw):this.waits=!1);let a=this.landT;this.landT=n.state==="fly"&&n.landed&&s>4?a+t:0,a<1.2&&this.landT>=1.2&&this.note(this.c.input.touch?"Thrust to take off again":"Space to take off again");let c=s-this.even-t;this.even=Math.abs(c)>.25?s:this.even+t+c*(1-Math.exp(-t*4));for(let u of this.ghosts.values())u.frame(t,this.even,r,o,e);n.state==="fly"&&this.knock(t,r),this.mine||=We(),this.mine.copy(this.c.rp),this.nose0||=We(0,1,0),this.turn||=We(),this.turn0||=We();let l=n.time-this.time0;l>.004?(this.turn.crossVectors(this.nose0,n.nose).multiplyScalar(l<.2?1/l:0).clampLength(0,5),this.nose0.copy(n.nose),this.time0=n.time):l>=0||(this.time0=n.time);let h=n.state==="fly"&&(n.thrusting!==this.thrust0||this.turn.distanceTo(this.turn0)>1.5);r-this.sentT>=(h?ow:n.state==="fly"||n.state==="ready"?rw:.25)-.004&&s>-20&&!this.net.self?.away&&(!this.watching||this.fin)&&(this.sentT=r,this.thrust0=n.thrusting,this.turn0.copy(this.turn),this.send(s))}send(t){let e=this.c.sim,n=new DataView(this.buf),s=2,r=this.c.missile,o=a=>In(Math.round(a*100),-32e3,32e3);r.emote&&(r.emote!==this.emo||r.t<this.emoT)&&(this.seq=this.seq+1&15),this.emo=r.emote,this.emoT=r.t,n.setUint8(0,1),n.setUint8(1,this.net.R.race&255),n.setUint8(s,this.net.self.slot),n.setUint8(s+1,tw[e.state]|(e.thrusting?4:0)|(e.landed?16:0)|(t<this.safe?32:0)),n.setUint8(s+2,r.emote?js.indexOf(r.emote)+1|this.seq<<4:0),n.setFloat32(s+4,e.state==="fly"?e.time:t),e.pos.toArray().forEach((a,c)=>n.setFloat32(s+8+c*4,a)),e.vel.toArray().forEach((a,c)=>n.setInt16(s+20+c*2,e.state==="fly"?o(a):0)),e.nose.toArray().forEach((a,c)=>n.setInt8(s+26+c,Math.round(a*127))),n.setUint16(s+30,In(e.progS*20,0,65535)),this.turn.toArray().forEach((a,c)=>n.setInt8(s+32+c,Math.round(a*25))),this.net.snap(this.buf)}knock(t,e){let n=this.c.sim,s=this.T,r=this.c.rp,o=this.mine||r;for(let a of this.ghosts.values()){let c=a.pos.distanceTo(r);if(!a.solid||s<this.safe){a.inside=c<2.5?e:-9;continue}if(e-a.inside<1.5){if(c<2.2)continue;a.inside=-9}let l=nn.copy(n.vel).sub(a.v).length(),h=nn.copy(r).sub(o).sub(Ai.copy(a.pos).sub(a.prev)).length(),u=In(Math.ceil(h/.7),2,14);if(c<9&&e-a.passT>1.4&&l>24&&(a.passT=e,this.c.snd.play("whoosh",.4,Ym(.95,1.2),this.c.pan(a.pos))),c>4+h||e-a.hitT<.4)continue;let f=!1;for(let p=1;p<=u&&!f;p++)f=lw(aw.lerpVectors(o,r,p/u),n.nose,cw.lerpVectors(a.prev,a.pos,p/u),a.dir,zr)<iw;if(!f)continue;zr.lengthSq()<.01&&zr.set(1,0,0).multiplyScalar(this.net.self.slot>a.slot?1:-1),zr.normalize();let d=In(-nn.copy(n.vel).sub(a.v).dot(zr)*ew,nw,ox);a.hitT=e,this.shove(zr,d,a),this.net.tell({k:"hit",to:a.slot,n:zr.toArray().map(p=>Math.round(p*100)/100),j:Math.round(d*10)/10})}}shove(t,e,n){let s=this.c.sim;s.vel.addScaledVector(t,e),s.landed&&(s.landed=!1,s.vel.y=Math.max(s.vel.y,5),this.c.missile.stop()),s.nose.addScaledVector(t,e/90).normalize(),s.shieldT=s.time+.9,n.push.addScaledVector(t,-e),Ds.copy(this.c.rp).add(n.pos).multiplyScalar(.5),this.c.fx.bump(Ds,t),this.c.snd.play("bump"+(1+Math.random()*3|0),In(e/18,.35,.9),Ym(.88,1.1)),this.c.shake(e/30),this.c.input.touch&&navigator.vibrate?.(25),this.knocks=(this.knocks||0)+1}hit(t){let e=this.ghost(t.from),n=this.net.self;if(!e||!n||!Array.isArray(t.n)||!t.n.every(Number.isFinite)||t.n.length!==3||!Number.isFinite(t.j))return;let s=performance.now()/1e3,r=this.c.sim;if(t.to!==n.slot){e.shown&&e.near<90&&this.c.far("bump1",e.pos,.5,()=>this.c.fx.bump(e.pos,yf));return}!r||r.state!=="fly"||this.T<this.safe||s-e.inside<1.5||s-e.hitT<.5||e.pos.distanceTo(r.pos)>12+nn.copy(r.vel).sub(e.v).length()*.3||(Ai.set(...t.n),!(Ai.lengthSq()<.1)&&(e.hitT=s,this.shove(Ai.normalize().negate(),In(t.j,0,ox),e)))}finish(){let t=this.c.sim;this.fin={t:Math.floor(t.time*100)/100,style:t.style},this.c.D.scrap+=40+Math.round(t.style/20),this.c.D.runs++,this.c.save.write(),this.net.tell({k:"fin",race:this.race,...this.fin})}reset(){this.c.screen==="pause"&&this.c.resume(),this.c.sim?.state==="fly"&&this.c.sim.crash("reset")}watch(){let t=this.c.sim;!this.on||!t||(t.state="watch",t.vel.set(0,0,0),this.watching=!0,this.c.missile.stop(),this.c.input.clear(),this.c.input.active=!1,document.body.classList.add("watch"))}next(t){let e=this.order().filter(n=>this.ghosts.get(n.slot)?.state<3).map(n=>n.slot);this.yaw=null,e.length&&(this.follow1=e[(e.indexOf(this.follow1)+t+e.length)%e.length])}key(t){if(!this.watching||!this.on)return!1;if(["ArrowRight","ArrowDown","Space","KeyD"].includes(t))this.next(1);else if(["ArrowLeft","ArrowUp","KeyA"].includes(t))this.next(-1);else return!1;return!0}follow(t){let e=this.c.gfx.cam,n=this.c.sim,s=this.c.level.world;this.on||(n.time+=t);let r=this.ghosts.get(this.follow1);if((!r||r.state===3)&&(this.follow1=this.order().map(o=>o.slot).find(o=>this.ghosts.get(o)?.state<3)??null,r=this.ghosts.get(this.follow1)),r&&this.on){let o=r.v,a=o.length(),c=Math.hypot(o.x,o.z);if(this.yaw??=c>3?Math.atan2(-o.x,-o.z):Math.hypot(r.dir.x,r.dir.z)>.1?Math.atan2(-r.dir.x,-r.dir.z):this.c.level.meta.start.yaw,c>4&&!r.landed){let f=Math.atan2(-o.x,-o.z)-this.yaw;this.yaw+=In(Math.atan2(Math.sin(f),Math.cos(f))*2.6*Math.min(1,c/20),-2.4,2.4)*t}let l=In(Math.atan2(r.landed?0:o.y,Math.max(c,9))*Math.min(1,a/18)*.6,-.95,.65),h=Math.cos(this.tilt+=(l-this.tilt)*(1-Math.exp(-t*3.2)));this.look.set(-Math.sin(this.yaw)*h,Math.sin(this.tilt),-Math.cos(this.yaw)*h);let u=0;for(let[f,d]of[[.32,0],[.9,0],[.7,1.2],[.7,-1.2],[2.5,0]]){Ai.set(-this.look.x-this.look.z*d,-this.look.y+f,-this.look.z+this.look.x*d).normalize();let p=s.ray(r.pos,Ai,12),x=p?p.distance-.6:11;if(x>u&&(u=x,fs.copy(r.pos).addScaledVector(Ai,x)),u>5)break}u<3&&fs.copy(r.pos).addScaledVector(yf,7),e.position.lerp(fs,e.position.distanceTo(fs)>60?1:1-Math.exp(-t*16)),Ds.copy(r.pos).addScaledVector(this.look,6)}else{let o=performance.now()/1e3*.12,a=22;this.yaw=null,fs.copy(n.target).add(nn.set(Math.sin(o)*a,8,Math.cos(o)*a)),Ds.copy(n.target).setY(n.target.y+2.5),Ai.copy(fs).sub(Ds).normalize();let c=s.ray(Ds,Ai,a);c&&fs.copy(c.point).addScaledVector(Ai,-1),e.position.lerp(fs,e.position.distanceTo(fs)>60?1:1-Math.exp(-t*3))}e.view&&e.clearViewOffset(),e.up.copy(yf),e.lookAt(Ds),e.fov=this.c.gfx.baseFov,e.updateProjectionMatrix(),this.c.rp.copy(e.position)}order(){let t=this.net.R;if(!t)return[];let e=this.c.sim?.state==="fly"?this.c.sim.time:this.T,n=a=>a.pid===this.net.pid?this.c.sim?.progS||0:this.ghosts.get(a.slot)?.along(e)||0,s=a=>{let c=t.fins.findIndex(l=>l.pid===a.pid);return c<0?99:c},r=a=>{let c=this.places?.indexOf(a.pid)??-1;return c<0?99:c},o=t.members.filter(a=>a.racing).sort((a,c)=>s(a)-s(c)||r(a)-r(c));for(let a=1;a<o.length;a++)for(let c=1;c<o.length;c++)s(o[c-1])===99&&n(o[c])>n(o[c-1])+2.5&&([o[c-1],o[c]]=[o[c],o[c-1]]);return this.places=o.map(a=>a.pid),o}tags(){let t=this.c.gfx.cam;t.updateMatrixWorld();for(let e of this.ghosts.values())e.name(t,innerWidth,innerHeight,this.watching&&e.slot===this.follow1)}board(){if(!this.on||!this.loaded||!this.net.R)return;let t=this.net.R,e=this.order(),n=e.findIndex(c=>c.pid===this.net.pid),s=zt("rank"),r=innerWidth<700||innerHeight<500,o=r&&e.length>4?e.slice(In(n-1,0,e.length-4),In(n-1,0,e.length-4)+4):e;if(t.phase==="load"){s.textContent="";return}if(s.textContent="",n>=0){let c=An("div","place",String(n+1));c.append(An("small","",`/${e.length}`)),s.append(c)}for(let c of o){let l=t.fins.find(d=>d.pid===c.pid),h=this.ghosts.get(c.slot),u=An("div",c.pid===this.net.pid?"me":c.away||h&&this.T>1&&!h.shown&&h.state<2?"off":""),f=An("i");f.style.background=Gc[c.slot],u.append(An("b","",String(e.indexOf(c)+1)),f,An("span","",c.name)),l&&u.append(An("em","",this.c.fmt(l.t))),s.append(u)}let a=(t.over||t.t0+Hm)-this.net.now();t.phase==="race"&&a<41&&s.append(An("div","left",`Ends in ${Math.max(0,Math.ceil(a))}`)),this.watching&&(zt("specName").textContent=this.ghosts.has(this.follow1)?`Watching ${t.members.find(c=>c.slot===this.follow1)?.name||""}`:"Waiting for the results")}hint(t){return this.watching?"":"<span>The clock starts by itself</span><br>"+(t?"<span>Left thumb turns the nose</span><span><b>Go</b> burns: tap it</span>":"<span><b>Space</b> burns: tap it</span><span><b>Arrows</b> turn the nose</span><span><b>R</b> back to the last checkpoint</span>")}wire(){let t=s=>()=>{this.c.snd.play("click",.28),s()};zt("oName").value=this.c.D.name||"";for(let s of[zt("oIn"),zt("oName")])s.onkeydown=r=>{r.key==="Enter"?(r.preventDefault(),Br(zt("oIn").value).length===6?this.join():s===zt("oName")?this.create():this.join()):r.key==="Escape"&&this.c.go("home")};zt("oName").oninput=s=>{let r=zt("oName").value,o=Gm(r);!s.isComposing&&o!==r&&(zt("oName").value=o)},zt("oIn").oninput=()=>{let s=zt("oIn").value;zt("oIn").value=Br(/room=/i.test(s)?s.split(/room=/i)[1]:s)},zt("oNew").onclick=t(()=>this.create()),zt("oJoin").onclick=t(()=>this.join()),zt("oShare").onclick=t(()=>this.share());let e=s=>t(()=>{let r=Fe.findIndex(o=>o.id===this.net.R.level);this.net.pick(Fe[(r+s+Fe.length)%Fe.length].id)});zt("oPrev").onclick=e(-1),zt("oFwd").onclick=e(1);let n=s=>t(()=>{if(performance.now()-this.opened<700)return;this.c.full();let r=Fe.findIndex(o=>o.id===this.net.R.level);this.net.start(Fe[(r+s)%Fe.length].id)});zt("oStart").onclick=n(0),zt("oNext").onclick=n(1),zt("oWatch").onclick=t(()=>{let s=this.net.R;s&&!this.on&&(s.phase==="race"||s.phase==="load")&&this.enter(!0)}),zt("specPrev").onclick=()=>this.next(-1),zt("specNext").onclick=()=>this.next(1),zt("specMenu").onclick=()=>this.c.pause()}url(t){let e=new URL(location.href);t?e.searchParams.set("room",t):e.searchParams.delete("room"),Or.set("room",t),history.replaceState(null,"",e)}link(){return`${location.origin}${location.pathname}?room=${this.net.R.code}`}async connect(t,e){if(this.busy)return;let n=this.c.D;n.name=zt("oName").value.trim()?kr(zt("oName").value):"",this.c.save.write(),this.c.full(),this.err="",this.busy=e,this.fill();try{await t(n.name||"Pilot"),this.busy="",this.url(this.net.R.code),this.fill()}catch(s){if(s.message==="stopped")return;this.busy="",this.err=Vc[s.message]||Vc.service,this.url(""),Vc[s.message]||console.error(s),this.fill()}}create(){return this.connect(t=>this.net.create(t,this.c.D.skin,"green-halt"),"Opening a room")}join(){let t=Br(zt("oIn").value);return t.length!==6?(this.err=Vc.code,this.fill()):this.connect(e=>this.net.join(t,e,this.c.D.skin),"Looking for the room")}open(t){t=Br(t);let e=Or.get("room")===t;zt("oIn").value=t,zt("room").classList.add("asked"),this.fill(),this.c.show("room"),e?this.connect(async n=>{let s=this.c.D.skin;for(let r=0;r<3;r++)try{return await this.net.join(t,n,s)}catch(o){if(!(o.message==="nobody"&&r<2)&&!(o.message==="service"&&r<2)){if(o.message==="nobody")break;throw o}await new Promise(a=>setTimeout(a,1500))}return this.net.create(n,s,"green-halt",t)},"Back to the room"):this.c.D.name?this.join():(this.err="",zt("oName").focus())}async share(){let t=this.link(),e=zt("oShare"),n=s=>{e.textContent=s,setTimeout(()=>{e.textContent="Share link"},1800)};if(this.c.input.touch&&navigator.share){try{await navigator.share({title:"One Way Trip",text:"Race me in One Way Trip",url:t})}catch{}return}try{await navigator.clipboard.writeText(t),n("Link copied")}catch{prompt("Copy this link",t)}}go(t){return t==="end"?(this.net.end(),!0):(t==="home"&&(this.net.R||this.busy)&&this.leave(),t==="home"&&(this.err="",this.url(""),zt("room").classList.remove("asked"),zt("oIn").value=""),t==="room"&&this.fill(),!1)}fill(){let t=this.net.R,e=zt("room"),n=this.net.isHost,s=!!t;e.dataset.v=s?"in":"enter";let r=zt("oMsg");r.textContent=this.busy?this.busy+"...":this.err,r.className=this.err&&!this.busy?"bad":"";for(let p of["oNew","oJoin","oName","oIn"])zt(p).disabled=!!this.busy;if(zt("oBack").textContent=s?"Leave room":"Back",zt("oTitle").textContent=s?t.phase==="done"?"Results":"Room":"Race friends",zt("oCount").textContent=s?`${t.members.length} of 8`:"",!s)return;zt("oCode").textContent=t.code;let o=zt("oList"),a=this.net.pid,c=t.phase==="done",l=Fe.find(p=>p.id===t.level),h=t.phase==="race"||t.phase==="load",u=t.members.filter(p=>!c||!t.fins.some(x=>x.pid===p.pid));o.textContent="";let f=(p,x,m)=>{let g=An("div","pl"+(p.pid===a?" me":"")+(p.away?" off":"")),y=An("i");y.style.background=Gc[p.slot],g.append(An("b","",x),y,An("span","",p.name),An("small","",p.away?"reconnecting":p.pid===t.host?"host":""),An("em","n",m?this.c.fmt(m.t):""),An("em","n sty",m?`${this.c.num(m.style)} style`:""),An("em","dnf",!m&&c?p.ran?"did not finish":"next race":""),An("em","w",p.wins?`${p.wins} won`:"")),o.append(g)};c&&t.fins.forEach((p,x)=>{let m=t.members.find(g=>g.pid===p.pid);f(m||{...p,wins:0},String(x+1),p)});for(let p of u)f(p,c?"-":"");zt("oLevel").textContent=l.name,zt("oVia").textContent=l.via,zt("oPrev").hidden=zt("oFwd").hidden=!n||h,zt("oStart").hidden=!n||h,zt("oStart").textContent=c?"Again":"Start",zt("oNext").hidden=!n||!c,zt("oWatch").hidden=!h;let d=t.members.find(p=>p.pid===t.host)?.name||"";zt("oWait").textContent=h?"A race is on. You are in the next one.":n?t.members.length<2?"Send your friends the link, or tell them the code.":"":`${d} picks the route and starts.`}};var Yt=i=>document.getElementById(i),cn=(i=0,t=0,e=0)=>new R(i,t,e),bf=cn(0,1,0),$I=cn(0,-1,0),ai=(i,t,e)=>Math.max(t,Math.min(e,i)),Ns=(i,t)=>i+Math.random()*(t-i),fe=Ps.d,ea=i=>{let t=Math.floor(i*100+1e-6);return`${Math.floor(t/6e3)}:${String(Math.floor(t/100)%60).padStart(2,"0")},${String(t%100).padStart(2,"0")}`},ar=i=>String(Math.round(i)).replace(/\B(?=(\d{3})+$)/g,"."),$t=new uu(Yt("view")),De=new hc($t.scene,$t.cam),_e=new Wu,Me="load",cx="home",ht=null,Ie=null,qi=null,ta=0,_i=0,lx=performance.now();var Af=0,Xi=0,dn=0,Mf=0,jm=5,h0=[],hx=0,Zm=0,Wc=99,Qm=9,_x=1,xx=!1,t0=cn(),e0=cn(),ei=cn(),Yc=cn(),Hr=cn(),vf=cn(),n0=cn(),Xc=cn(),Ne=cn(),Cn=cn(),Tf=cn(),Qn=cn(),Pe=new Ao($t.scene,{cue(i,t,e){ux()||_e.play(i,t*(vx[i]||1),1,0,"emote")},puff(i,t){De.cig(i,t)},aim:()=>ht?dc(Ie.world,ei,ht.vel,Tf.set(-Math.sin(ht.view),0,-Math.cos(ht.view))):dc(Ie.world,En.p,hw,Tf.set(-Math.sin(En.yaw),0,-Math.cos(En.yaw))),bang(i){De.boom(i,!1,i.y),ux()||_e.play("crash",.42,Ns(.94,1.05),ht?g0(i):0),ht&&(dn=Math.max(dn,.4))},end(){Me==="fly"&&ht?.landed&&!ht.composed&&(ht.composed=!0,ht.award("COMPOSED",50))},stop(){_e.cut("emote")}}),hw=cn(),ux=()=>["home","board","settings","room"].includes(Me),vx={clap:3,sip:2.4,lighter:1.8,guitar:1.6,thud:.7,crash:.7,exhale:1.4},ps=Vy();$t.scene.add(ps);var ds=new Ye(new _r(1,8),new yn({color:"#0a0f08",transparent:!0,opacity:.4,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));$t.scene.add(ds);var ke=new Xu(Yt("view"),{key(i){if(_e.unlock(),Me==="fly"){if(Ze.key(i))return;i==="KeyR"?$c():i==="Escape"||i==="KeyP"?Gr(!0):i==="KeyE"?Ax():/^Digit[1-4]$/.test(i)&&wx(fe.emotes4[+i[5]-1]);return}if(Me==="pause"&&(i==="Escape"||i==="KeyP")&&performance.now()-Sx>250)return Vr("resume");if((Me==="pause"||Me==="result")&&i==="KeyR")return Vr("restart");if(Me==="result"&&i==="Escape")return Vr("board");if(i==="Escape"&&["board","shop","settings"].includes(Me)||i==="Escape"&&Me==="room"&&!Ze.net.R)return Vr(Me==="settings"?"back":"home");if(i==="ArrowDown"||i==="ArrowUp"||i==="ArrowLeft"||i==="ArrowRight"){let t=[...Yt(Me)?.querySelectorAll("button:not(:disabled),input,a")||[]].filter(n=>n.offsetParent);if(!t.length||document.activeElement?.type==="range"&&/Left|Right/.test(i))return;let e=t.indexOf(document.activeElement);t[(e+(/Down|Right/.test(i)?1:-1)+t.length)%t.length].focus()}},up(){Rf()},pick(i){Rx(i)},tap(){_e.unlock()},device(){document.body.classList.toggle("touch",ke.touch),m0()}}),Sx=0,fx=0,Ze=new xf({gfx:$t,fx:De,snd:_e,missile:Pe,input:ke,save:Ps,D:fe,GAIN:vx,fmt:ea,num:ar,msg:na,show:Yi,menu:Pf,go:Vr,rp:ei,openShop:i=>gw(i),pan:i=>g0(i),full:Tx,prefetch(i){u0(i).catch(()=>{})},resume(){Gr(!1)},pause(){Gr(!0)},shake(i){dn=Math.max(dn,i)},async load(i,t){await Cf(i,Fe.find(e=>e.id===i).name),ht=new yc(Ie.world,t(Ie)),$c(!0)},get sim(){return ht},get level(){return Ie},get screen(){return Me},get acc(){return ta}});document.body.classList.toggle("touch",ke.touch);addEventListener("pointerdown",()=>_e.unlock(),!0);document.addEventListener("visibilitychange",()=>{document.hidden?(Me==="fly"&&Gr(!0),_e.suspend(!0)):_e.suspend(!1)});var Jo=new Map;async function u0(i){if(Jo.has(i))return Jo.get(i);let t=()=>fetch(`assets/levels/${i}.bin`),e=await t().catch(()=>new Promise(o=>setTimeout(o,900)).then(t));if(!e.ok)throw new Error("level "+e.status);let{meta:n,geos:s}=U_(await new Response(e.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()),r={id:i,meta:n,geo:s.solid,world:new Gu(s.solid)};if(Jo.set(i,r),Jo.size>3){for(let o of Jo.keys())if(o!==i&&o!=="green-halt"&&o!==Ie?.id){Jo.delete(o);break}}return r}var uw=()=>new Promise(i=>{let t=setTimeout(i,120);requestAnimationFrame(()=>{clearTimeout(t),setTimeout(i)})});async function Cf(i,t){let e=++fx;if(Ie?.id!==i){Yi("load"),Yt("lName").textContent=t,Yt("lErr").textContent="",await uw();let n;try{n=await u0(i)}catch(o){throw Yt("lErr").textContent="Could not load this route. Check the connection and reload the page.",o}if(e!==fx)throw new Error("stale");Ie=n,$t.setLevel(Ie.meta,Ie.geo);let s=Ie.meta.target;ps.position.set(...s.p),ps.rotation.y=s.yaw||0;let r=Ie.world.ray(Ne.set(s.p[0],s.p[1]+3,s.p[2]),Cn.set(0,-1,0),14);r&&(ps.position.y=r.point.y+1.28)}De.clear(),ps.wreck(!1),qi=Fe.find(n=>n.id===i)}var Ef=()=>!!document.fullscreenElement,Mx=!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen),i0=!1,bx=()=>document.documentElement.requestFullscreen({navigationUI:"hide"}).catch(()=>{});function Tx(){ke.touch&&Mx&&!Ef()&&!i0&&bx()}function fw(){Ef()?(i0=!0,document.exitFullscreen().catch(()=>{})):(i0=!1,bx())}document.body.classList.toggle("nofull",!Mx);document.addEventListener("fullscreenchange",()=>{document.querySelectorAll(".fs").forEach(i=>{i.textContent=Ef()?"Exit full screen":"Full screen"}),!Ef()&&Me==="fly"&&Gr(!0)});async function wf(i){let t=Fe.find(e=>e.id===i);Tx(),await Cf(i,t.name),ht=new yc(Ie.world,Ie.meta),$c(),fe.last=i,Ps.write()}function $c(i){if(Ze.on&&i!==!0)return Ze.reset();ht&&(ht.reset(),ht.reset(),Pe.stop(),De.clear(),ps.wreck(!1),h0=[],ta=Af=Xi=0,dn=0,_x=1,l0=!0,ke.clear(),yi.pitch=yi.side=0,Wc=99,Ex(),jo=0,Yt("style").lastChild.textContent="0",Yt("pops").textContent="",Yt("split").textContent="",na(""),f0=!0,m0(),Yi("fly"))}var f0=!0,jo=0,Ex=()=>{t0.copy(ht.pos),e0.copy(ht.nose),n0.copy(ht.pos).addScaledVector(ht.nose,-1.6)};function Gr(i){i!==(Me==="pause")&&(i?(Sx=performance.now(),ke.clear(),Yt("pName").textContent=qi.name,Yi("pause"),_e.hush()):(ke.clear(),Yi("fly")))}var d0=()=>Me==="fly"&&ht?.state==="fly";function wx(i){!d0()||!fe.emotes.includes(i)||(fe.emote!==i&&(fe.emote=i,Ps.write()),Pe.play(i))}var Ln={on:!1,down:!1,t:0,i:-1};function Ax(){d0()&&(Object.assign(Ln,{down:!0,t:0,i:fe.emotes4.indexOf(fe.emote)}),ke.ring=!0)}function Cx(){Ln.on||(Ln.on=ke.still=!0,Yt("ring").classList.add("on")),yu(Yt("ringIn"),fe.emotes4.map(i=>i&&Ro(i)),Ln.i,{keys:!ke.touch}),Yt("ringName").textContent=fe.emotes4[Ln.i]?Ro(fe.emotes4[Ln.i]).name:""}function Rx(i){!Ln.down||Ln.on&&Ln.i===i||(fe.emotes4[i]&&(Ln.i=i),Cx())}function Rf(i=!0){if(!Ln.down)return;let t=fe.emotes4[Ln.i]||fe.emote;Ln.down=Ln.on=ke.ring=ke.still=!1,Yt("ring").classList.remove("on"),Yt("ringKnob").style.transform="",i&&wx(t)}function dw(i){if(Ln.down){if(!ke.ring||!d0())return Rf(!1);(Ln.t+=i)>.17&&!Ln.on&&Cx()}}for(let i of document.querySelectorAll(".list button"))i.addEventListener("pointerenter",t=>{t.pointerType==="mouse"&&i.focus({preventScroll:!0})});function Yi(i){Me==="shop"&&i!=="shop"&&qc.left(),Me=i,ke.touch&&document.activeElement?.blur(),document.body.dataset.screen=i,ke.active=i==="fly"&&!Ze.watching,i!=="fly"&&(Rf(!1),_e.hush()),i!=="load"&&i!=="fly"&&!ke.touch&&Yt(i).querySelector(i==="shop"?".good.sel":i==="board"?".row.cur":"button")?.focus({preventScroll:!1})}var Px=i=>i<3+Math.max(fe.open||0,Fe.filter(t=>fe.best[t.id]).length),p0=()=>Fe.find((i,t)=>Px(t)&&!fe.best[i.id])||Fe.find(i=>i.id===fe.last)||Fe[0];async function Pf(i){ht=null,ke.clear(),Pe.stop(),(document.body.dataset.menu!=="1"||Ie?.id!=="green-halt")&&await Cf("green-halt","One Way Trip"),De.clear(),Pe.setSkin(fe.skin),Mf=0,s0=!0,jm=Ns(3,5),Yi(i)}var s0=!0;async function Vr(i){if(Me==="shop"&&i==="home"&&qc.back)return _e.play("click",.28),qc.back();if(!Ze.go(i)){if(_e.unlock(),i!=="play"&&i!=="resume"&&i!=="restart"&&i!=="next"&&_e.play("click",.28),i==="full")return fw();if(i==="back"&&(i=cx==="pause"?"pause":"home"),i==="settings"&&(cx=Me),i==="play")return wf(p0().id);if(i==="resume")return Gr(!1);if(i==="restart")return $c();if(i==="next"){let t=Fe.indexOf(qi);return wf(Fe[(t+1)%Fe.length].id)}if(i==="pause")return Yi("pause");if(i==="board"&&pw(),i==="shop"&&qc.open(),i==="settings"&&yw(),i==="home"&&Ix(),ht&&i!=="settings")return Pf(i);Yi(i)}}document.addEventListener("click",i=>{let t=i.target.closest("[data-go]");t&&Vr(t.dataset.go)});function Ix(){Yt("nextName").textContent=p0().name}function pw(){let i=Fe.filter(n=>fe.best[n.id]).length;Yt("bCount").textContent=`${i} of ${Fe.length} delivered`;let t=Yt("rows");t.textContent="";let e=p0();Fe.forEach((n,s)=>{let r=document.createElement("button"),o=fe.best[n.id],a=Px(s);r.className="row"+(n===e?" cur":""),r.disabled=!a,r.innerHTML=`<span class="no">${s+1}</span><span class="nm">${n.name}</span><span class="via">${a?n.via:`Opens after ${s-2} deliveries`.replace(" 1 deliveries"," 1 delivery")}</span><span class="n best">${o?ea(o.t):a?"-:--,--":""}</span><span class="n sty">${o?ar(o.style):""}</span><i class="medal m${o?hu(n,o.t):0}"></i>`,r.onclick=()=>wf(n.id),t.append(r),a&&mw(r.querySelector(".nm"),s)})}function mw(i,t){let e=i.textContent,n="ABCDEFGHIKLMNOPRSTUW",s=-t*.8,r=()=>{if(s+=1.4,s>=e.length||!i.isConnected){i.textContent=e;return}i.textContent=[...e].map((o,a)=>a<s||o===" "?o:n[Math.random()*n.length|0].toLowerCase()).join(""),setTimeout(r,28)};r()}var qc=Gy({D:fe,save:Ps,missile:Pe,fx:De,snd:_e,num:ar,input:ke,look(){Ze.look?.()},puffAt(){De.puff(Ne.copy(En.p).setY(En.p.y-1.4),7,3,.8,1)}});function gw(i){return qc.open(i),ht?Pf("shop"):Yi("shop")}function r0(){let i=fe.set;_e.volume(i.vol/100),ke.plane=i.plane;let t=i.sharp?900:372;$t.lines!==t&&($t.lines=t,$t.resize())}function yw(){let i=fe.set;for(let[t,e,n]of[["sVol","vol",""]]){let s=Yt(t);s.value=i[e],s.nextElementSibling.textContent=i[e]+n,s.oninput=()=>{i[e]=+s.value,s.nextElementSibling.textContent=i[e]+n,r0(),Ps.write()}}document.querySelectorAll(".tg").forEach(t=>{let e=t.dataset.set,n=()=>{t.lastChild.textContent=i[e]?"On":"Off",t.lastChild.className=i[e]?"":"off"};n(),t.onclick=()=>{i[e]=!i[e],n(),r0(),Ps.write(),dx(),_e.play("click",.28)}}),dx()}function dx(){let i=fe.set.plane;Yt("keys").innerHTML=(ke.touch?[["Left thumb",`turns the nose, pull ${i?"down":"up"} to raise it`],["Go","burns: tap it"],["Emote","tap: the last one, hold: pick"],["Restart","at once"]]:[["Left, right","turn the nose, A and D too"],[i?"Down":"Up",`nose up, ${i?"S":"W"} too`],[i?"Up":"Down",`nose down, ${i?"W":"S"} too`],["Space","burn: tap it"],["E","last emote, hold to pick with WASD"],["R","restart at once"],["Esc","pause"]]).map(t=>`<span><b>${t[0]}</b> ${t[1]}</span>`).join("")}Yt("cPause").onclick=()=>Gr(!0);Yt("cRestart").onclick=()=>$c();{let i=Yt("cEmote"),t=null,e=0,n=0;i.addEventListener("pointerdown",r=>{if(t===null){r.preventDefault(),t=r.pointerId,e=r.clientX,n=r.clientY;try{i.setPointerCapture(t)}catch{}i.classList.add("on"),Ax()}}),i.addEventListener("pointermove",r=>{if(r.pointerId!==t)return;let o=r.clientX-e,a=r.clientY-n,c=Math.hypot(o,a),l=Math.min(1,30/(c||1));Yt("ringKnob").style.transform=`translate(${o*l}px,${a*l}px)`,c>18&&Rx(Math.abs(o)>Math.abs(a)?o>0?1:3:a>0?2:0)});let s=r=>o=>{o.pointerId===t&&(t=null,i.classList.remove("on"),Rf(r))};i.addEventListener("pointerup",s(!0)),i.addEventListener("pointercancel",s(!1)),i.addEventListener("lostpointercapture",s(!1))}function m0(){let i=fe.set.plane?"down":"up";Yt("hint").innerHTML=f0?Ze.on?Ze.hint(ke.touch):(ke.touch?`<span><b>Go</b> burns: tap it</span><br><span>Left thumb turns the nose, pull ${i} to raise it</span><br>`:`<span><b>Space</b> burns: tap it</span><span><b>Arrows</b> turn the nose, <b>${i}</b> raises it</span><br>`)+"<span>The ring shows where you drift. Point away from it and burn to turn or stop</span><br><span>Hit the tank at the end</span>"+(ke.touch?"":"<span><b>E</b> emote, hold to pick</span><span><b>R</b> restart</span>"):""}var o0=0;function na(i,t=0,e=""){let n=Yt("msg");n.textContent!==i&&(n.textContent=i),n.className="px "+e,o0=t}var px={wall:"SIGNAL LOST",water:"SUNK",mover:"MIND THE GAP",airspace:"OFF THE MAP"},g0=i=>Ne.copy(i).sub($t.cam.position).normalize().dot(Hr)*.7;function Jm(i){switch(i.type){case"launch":De.launch(Ne.copy(ht.pos).setY(ht.pos.y-1.2)),_e.play("launch",.7),dn=.35,f0=!1,m0();break;case"burn":Qm>.35&&_e.play("ignite",.4,Ns(.95,1.06));break;case"takeoff":Pe.stop(),ht.time>.2&&De.puff(Ne.copy(ht.pos).setY(ht.pos.y-1.4),16,9,1.6);break;case"land":De.puff(Ne.copy(ht.pos).setY(ht.pos.y-1.4),16,9,1.7),_e.play("land",ai(.35+i.hard/18,.35,1),Ns(.94,1.05)),dn=Math.max(dn,i.hard/40);break;case"bump":i.vn>2&&(_e.play("bump"+(1+Math.random()*3|0),ai(i.vn/16,.12,.85),Ns(.88,1.1)),De.bump(Ne.copy(ht.pos).addScaledVector(i.n,-.5),i.n),dn=Math.max(dn,i.vn/34));break;case"crash":Pe.stop(),Qn.copy(ht.pos),De.boom(ht.pos,!1,ht.pos.y-6),_e.play(i.reason==="water"?"splash":"crash",.75,Ns(.94,1.05)),dn=1,Af=0,na(px[i.reason]||px.wall,9);break;case"respawn":na(""),Ex(),yi.pitch=0;break;case"checkpoint":{h0[i.i]=ht.time;let t=fe.best[qi.id]?.splits?.[i.i],e=Yt("split");if(t){let n=ht.time-t;e.textContent=`${n<0?"-":"+"}${Math.abs(n).toFixed(2).replace(".",",")}`,e.className="px "+(n<0?"good":"bad"),a0=1.6}break}case"style":_w(i);break;case"win":xw();break}}var a0=0;function _w(i){let t=document.createElement("div");t.className="pp",t.textContent=`+${ar(i.pts)}`;let e=document.createElement("small");e.textContent=i.name,t.append(e);let n=Yt("pops");for(n.append(t);n.children.length>4;)n.firstChild.remove();if(setTimeout(()=>t.remove(),1500),i.pts>=60){let s=Yt("style");s.classList.remove("pop"),s.offsetWidth,s.classList.add("pop")}}var Lx=null;function xw(){if(Qn.copy(ps.position),ps.wreck(!0),Pe.stop(),De.boom(Qn,!0,ps.position.y-1.2),_e.play("boom",1),_e.hush(),dn=1.6,Xi=0,Ze.on)return Ze.finish();let i=Math.floor(ht.time*100)/100,t=fe.best[qi.id],e=hu(qi,i),n=t?hu(qi,t.t):0,s=40+Math.round(ht.style/20)+(t?0:100)+Math.max(0,e-n)*50;fe.scrap+=s,fe.runs++,Lx={t:i,md:e,got:s,old:t,style:ht.style,log:{...ht.log}};let r={...t||{t:1e9,style:0}};i<r.t&&(r.t=i,r.splits=h0.slice()),r.style=Math.max(r.style,ht.style),fe.best[qi.id]=r,Ps.write()}function vw(){let i=Lx,t=Fe.indexOf(qi),e=hp(qi);Yt("rNo").textContent=`No. ${String(t+1).padStart(2,"0")}`,Yt("rName").textContent=qi.name,Yt("rTime").textContent=ea(i.t),Yt("rStyle").textContent=ar(i.style);let n=(s,r,o,a)=>{s.textContent=i.old?a?`Best yet, was ${o}`:`Best ${o}`:"First delivery",s.className=a&&i.old?"new":""};n(Yt("rBest"),i.t,i.old&&ea(i.old.t),i.old&&i.t<i.old.t),n(Yt("rBestS"),i.style,i.old&&ar(i.old.style),i.old&&i.style>i.old.style),i.old||(Yt("rBestS").textContent=""),Yt("rLog").innerHTML=Object.entries(i.log).sort((s,r)=>r[1]-s[1]).slice(0,6).map(([s,r])=>`<li><span>${s[0]+s.slice(1).toLowerCase()}</span><span>${ar(r)}</span></li>`).join(""),Yt("rMedal").firstChild.className="m"+i.md,Yt("rMedal").lastChild.textContent=["No medal","Bronze","Silver","Gold"][i.md],Yt("rNext").textContent=i.md<3?`${["Bronze","Silver","Gold"][i.md]} at ${ea(e[2-i.md])}`:"",Yt("rScrap").textContent=`+${i.got} scrap`,Yt("aNext").textContent=t<Fe.length-1?"Next":"First route",ke.clear(),Yi("result")}var En={p:cn(),yaw:0};function Dx(i){let t=i.menu||{},e=t.p?t:{p:Po(i.route,300).p,yaw:0};En.p.set(...e.p),En.yaw=e.yaw;let n=Ie.world.ray(Ne.copy(En.p).setY(En.p.y+1),Cn.set(0,-1,0),200);n&&(En.p.y=n.point.y+$e.stand)}var yi={pitch:0,side:0,d:9};function Sw(i){let t=$t.cam,e=ht.vel,n=e.length(),s=Math.hypot(e.x,e.z),r=g=>1-Math.exp(-i*g),o=ke.look;Hr.set(Math.cos(ht.view),0,-Math.sin(ht.view));let a=ai(Math.atan2(e.y,Math.max(s,9))*Math.min(1,n/18)*.6,-.95,.65);if(yi.pitch+=(a-.1-yi.pitch)*r(3.2),yi.side+=(Yc.dot(Hr)*.17-yi.side)*r(4),(o.idle+=i)>.5){let g=r(3);o.x-=o.x*g,o.y-=o.y*g}let c=ht.view-yi.side-o.x,l=ai(yi.pitch+o.y,-1.3,1.1),h=Math.cos(l);Xc.set(-Math.sin(c)*h,Math.sin(l),-Math.cos(c)*h);let u=innerHeight>innerWidth,f=u?3:2.5;Ne.copy(ei).y+=f;let d=Ie.world.ray(ei,bf,f+.5);d&&(Ne.y=ei.y+Math.max(.2,d.distance-.5));let p=(u?11:9.5)+Math.min(5,n*.03),x=Ie.world.ray(Ne,Cn.copy(Xc).negate(),p+.6);x&&(p=Math.max(1.4,x.distance-.6)),yi.d+=(p-yi.d)*r(p<yi.d?26:4),t.position.copy(Ne).addScaledVector(Xc,-yi.d);let m=Ie.world.closest(t.position,.45);m&&t.position.add(Cn.copy(t.position).sub(m.point).normalize().multiplyScalar(.45-m.distance)),t.up.copy(bf),t.lookAt(Ne.copy(t.position).add(Xc)),t.fov=$t.baseFov+ai((n-25)/70,0,1)*11,ww(u?.12:.04),c0(i)}var Nx=13,ti=new yr(new bi(1,1),new yn({fog:!1,depthTest:!1,transparent:!0,opacity:.85}),Nx+1);ti.renderOrder=20;ti.frustumCulled=!1;ti.count=0;var Ri=new Ye(new Va(.72,1,20),new yn({color:"#ffe21a",fog:!1,depthTest:!1,transparent:!0}));Ri.renderOrder=21;Ri.visible=!1;$t.scene.add(ti,Ri);var mx=new Ht,gx=cn(),Mw=new Wt("#ffffff"),bw=new Wt("#ff4a2a"),Tw=new Wt("#9dff5a");function Ew(){if(ti.count=0,Ri.visible=!1,!ht||ht.landed||ht.state!=="fly"||Me!=="fly")return;let i=Ne.copy(ei),t=Cn.copy(ht.vel),e=$t.cam.quaternion,n=$t.cam.position,s=1/11,r=t.length(),o=0,a=2.6;if(!(r<2)){Ri.visible=r>5,Ri.position.copy(i).addScaledVector(t,45/r),Ri.quaternion.copy(e),Ri.scale.setScalar(n.distanceTo(Ri.position)*.019),Ri.material.opacity=ai((r-5)/10,0,1);for(let c=0;c<Nx;c++){t.multiplyScalar(1-$e.drag*t.length()*s),t.y-=$e.gravity*s;let l=t.length()*s,h=Ie.world.ray(i,Tf.copy(t).normalize(),l+.5);if(h){let u=h.normal.y>.7&&h.mat!==5&&-t.dot(h.normal)<$e.land;ti.setMatrixAt(o,mx.compose(Tf.copy(h.point).addScaledVector(h.normal,.2),e,gx.setScalar(ai(n.distanceTo(h.point)*.035,.5,5)))),ti.setColorAt(o++,u?Tw:bw);break}i.addScaledVector(t,s),!((a-=l)>0)&&(ti.setMatrixAt(o,mx.compose(i,e,gx.setScalar(n.distanceTo(i)*(.013-c*4e-4)))),ti.setColorAt(o++,Mw))}ti.count=o,ti.instanceMatrix.needsUpdate=!0,ti.instanceColor&&(ti.instanceColor.needsUpdate=!0)}}function ww(i){let t=innerWidth,e=innerHeight;$t.cam.setViewOffset(t,e,0,Math.round(e*i),t,e)}function c0(i){if(dn=Math.max(0,dn-i*(1.6+dn)),!fe.set.shake||dn<=0)return;let t=dn*dn*.35+dn*.06,e=_i*40;$t.cam.position.x+=Math.sin(e*1.3)*t,$t.cam.position.y+=Math.sin(e*1.7+2)*t,$t.cam.rotateZ(Math.sin(e)*t*.05)}var Ci={p:cn(),l:cn(),P:cn(),L:cn()};function Aw(i){$t.cam.view&&$t.cam.clearViewOffset();let t=$t.cam,e=En.yaw,n=Ne.set(-Math.sin(e),0,-Math.cos(e)),s=Hr.set(Math.cos(e),0,-Math.sin(e)),r=innerHeight>innerWidth,o=Me==="shop",a=Math.sin(_i*.11),c=o?r?11.5:6.8:r?11:8.5;Ci.P.copy(En.p).addScaledVector(n,-c).addScaledVector(s,o?.3:a*1.3).add(Cn.set(0,(o?.7:1.5)+Math.sin(_i*.17)*.2,0)),Ci.L.copy(En.p).addScaledVector(s,r?o?0:-.8:o?innerHeight<481?-3:-2:-3.1).add(Cn.set(0,r?o?-3.1:1.1:o?.35:1.4,0));let l=s0?1:1-Math.exp(-i*5);s0=!1,Ci.p.lerp(Ci.P,l),Ci.l.lerp(Ci.L,l),t.position.copy(Ci.p);let h=Ie.world.ray(Ne.copy(t.position).setY(t.position.y+6),Cn.set(0,-1,0),8);h&&h.distance<6.8&&(t.position.y+=6.8-h.distance),t.lookAt(Ci.l),t.fov=$t.baseFov*.8,t.updateProjectionMatrix()}function Cw(i){let t=ht.vel.length(),e=ht.thrusting&&ht.state==="fly",n=ai((t-8)/85,0,1);_e.loop("engine",e?.5:0,.96+n*.14,e?9e3:900,e?.012:.035),_e.loop("rumble",e?.42:0,.95+n*.1,18e3,e?.02:.06);let s=ht.near<6?1-ht.near/6:0;_e.loop("wind",ht.landed?.05:Math.pow(n,1.5)*(.75+s*.5)+.02,.72+n*.6,700+n*9e3+s*4e3,.09),_e.loop("scrape",ht.contact>0&&t>8?.4:0,.8+n*.5,9e3,.03);let r=0;for(let o of Ie.meta.movers||[])if(o.type==="train")for(let a of wr(o,ht.time))r=Math.max(r,1-Math.hypot(a.c[0]-ei.x,a.c[1]-ei.y,a.c[2]-ei.z)/95);if(_e.loop("train",r>0?r*r*.8:0,1,1200+r*12e3,.1),Wc>6&&ht.near<4.5&&t>32?(_e.play("whoosh",ai((t-20)/70,.2,.75),Ns(.9,1.2),ht.nearPoint?g0(ht.nearPoint):0),Wc=ht.near):ht.near>8?Wc=99:ht.near<4.5&&(Wc=ht.near),(hx-=i)<0){hx=.15;let o=0;for(let a of[[0,1,0],[1,.3,0],[-1,.3,0],[0,.3,1],[0,.3,-1]]){let c=Ie.world.ray(ei,Ne.set(...a).normalize(),26);c&&(o+=(a[1]===1?2:1)*(1-c.distance/40))}Zm+=(ai((o-1.6)/3,0,1)-Zm)*.4,_e.room(Zm*.7)}}function Ux(i){if(_i+=i,dw(i),ht&&Me!=="load"){let t=(Me==="fly"||Ze.on)&&!xx;if(t){let n=Ze.on&&Me!=="fly"?{}:Qo?Qo():ke.read();for(!Qo&&!Ze.on&&(n.go?l0&&(n.go=!1):l0=!1,ht.state==="ready"&&n.go&&ht.launch()),ta+=Ze.on?Ze.clock(i):Math.min(i,.1)*_x;ta>=tn;){ta-=tn,t0.copy(ht.pos),e0.copy(ht.nose),ht.step(n),Qo&&Object.assign(n,Qo());for(let s of ht.ev.splice(0))Jm(s);Qm=ht.thrusting?0:Qm+tn}for(let s of ht.ev.splice(0))Jm(s);if(ht.state==="dead"&&(Af+=i)>.75&&(ht.respawn(),ht.ev.splice(0).forEach(Jm)),ht.state==="done"){let s=Xi;Xi+=i,ps.toss(i);for(let[r,o,a]of[[.16,1.6,1],[.38,-1.8,.4],[.7,.4,1.8]])s<r&&Xi>=r&&(De.boom(Ne.copy(Qn).add(Cn.set(o,a,o)),r<.2,Qn.y-1.2),dn=Math.max(dn,.8));Xi>2.1&&(Ze.on?Ze.watch():vw())}}else Me==="result"&&(Xi+=i);let e=ai(ta/tn,0,1);ei.lerpVectors(t0,ht.pos,e),Yc.lerpVectors(e0,ht.nose,e).normalize(),Ze.on&&Ze.frame(i,_i),(Ze.on||Me!=="pause"&&Me!=="settings")&&($t.updateMovers(ht.time),Rw(i)),Pw(i),t&&Cw(i),(ht.state==="done"||ht.state==="watch")&&_e.hush()}else if(Me!=="load"){Mf+=i,Hr.set(Math.cos(En.yaw),0,-Math.sin(En.yaw)),Pe.root.visible=!0,ti.count=0,Ri.visible=!1,Pe.finMat.emissiveIntensity=0,Pe.update(i,En.p,bf,Hr,_i),!Pe.emote&&Me!=="shop"&&Mf>jm&&(Pe.play(Math.random()<.6?"smoke":fe.emotes[Math.random()*fe.emotes.length|0]),jm=Mf+Ns(13,19)),Aw(i),Fx(En.p);let t=Pe.glowK;$t.flame.intensity=t*6,$t.flame.position.copy(En.p).add(Ne.set(0,.6,0)).addScaledVector($t.cam.getWorldDirection(Cn),-1),De.tips(Pe.tips(),!1),$t.updateMovers(_i),De.update(i)}}var l0=!1,Qo=null;function Rw(i){let t=ht,e=t.state==="fly"||t.state==="ready";if(Pe.root.visible=e,ti.count=0,Ri.visible=!1,t.state==="watch"){ds.visible=!1,$t.flame.intensity=0,Ze.follow(i),De.tips(Pe.tips(),!1),De.update(i);return}if(t.state==="done"){let r=$t.cam,o=Xi*.16+t.view+.4,a=15+Math.min(Xi,1.5)*5;Ci.P.copy(Qn).add(Ne.set(Math.sin(o)*a,6.5,Math.cos(o)*a)),Cn.copy(Ci.P).sub(Qn).normalize();let c=Ie.world.ray(Ne.copy(Qn).setY(Qn.y+2.5),Cn,a);c&&Ci.P.copy(c.point).addScaledVector(Cn,-1),r.position.lerp(Ci.P,1-Math.exp(-i*2.2)),r.lookAt(Ne.copy(Qn).setY(Qn.y+(innerHeight>innerWidth?-4:-1.5))),c0(i),$t.flame.intensity=Math.max(150+Math.sin(_i*23)*25+Math.sin(_i*37)*20,900*(1-Xi*2)),Xi>.4&&De.burn(Qn,i),$t.flame.position.copy(Qn).setY(Qn.y+3),ds.visible=!1,De.tips(Pe.tips(),!1),De.update(i);return}if(t.state==="dead"){c0(i),ds.visible=!1,$t.flame.position.copy(Qn),$t.flame.intensity=Math.max(0,400*(1-Af*3)),De.tips(Pe.tips(),!1),De.update(i);return}Sw(i),Ew(),Pe.update(i,ei,Yc,Hr,_i),Pe.root.updateMatrixWorld(),Pe.tail(vf);let n=t.thrusting;n&&De.exhaust(n0,vf,Yc,t.vel,Pe.skin.flame||"fire",i),n0.copy(vf),t.burn&&n&&De.scorch(t.burn);let s=Pe.finMat;s.emissiveIntensity+=((n?1:0)-s.emissiveIntensity)*(1-Math.exp(-i*20)),$t.flame.position.copy(vf),$t.flame.intensity=n?46*Ns(.8,1.15):0,Pe.glowK&&!n&&($t.flame.intensity=Pe.glowK*6,$t.flame.position.copy(ei).add(Ne.set(0,.6,0)).addScaledVector(Xc,-1)),De.tips(Pe.tips(),!t.landed&&t.vel.length()>45),Fx(ei),De.update(i)}function Fx(i){let t=Cn.copy($t.u.uSun.value).negate(),e=Ie.world.ray(i,t,70);if(ds.visible=!!e,!e)return;ds.position.copy(e.point).addScaledVector(e.normal,.06),Ne.copy(e.point).add(e.normal),ds.up.copy(bf),ds.lookAt(Ne);let n=1-e.distance/70;ds.scale.set(.65,ht?.9:1.3,1),ds.material.opacity=.42*n}var Ko=cn(),Sf=cn(),Km=0,yx=0;function Pw(i){if(Me!=="fly")return;let t=ht;Ze.on&&Ze.tags(),Yt("time").textContent=ea(t.time),jo!==t.style&&(jo=Math.min(t.style,jo+Math.max(1,Math.ceil((t.style-jo)*Math.min(1,i*14)))),Yt("style").lastChild.textContent=ar(jo)),Yt("speed").firstChild.textContent=Math.round(t.vel.length()),a0>0&&(a0-=i)<=0&&(Yt("split").textContent=""),t.warn>.1&&t.state==="fly"?na(`TURN BACK ${Math.max(0,$e.outside-t.warn).toFixed(1).replace(".",",")}`,.1,"warn"):o0>0&&(o0-=i)<=0&&na("");let e=Yt("mark"),n=Ie.meta.route,s=n.at(-1).s;if(!fe.set.guide||t.state!=="fly"){e.style.display="none";return}if((yx-=i)<0){yx=.12;let f=Math.min(s,t.progS+26);for(let d=f,p=0;d<Math.min(s,t.progS+320)&&p<2;d+=11){Ne.set(...Po(n,d).p).sub(t.pos);let x=Ne.length();Ie.world.ray(t.pos,Ne.divideScalar(x||1),x)?p++:(p=0,f=d)}Km=f>s-14?s:f}let r=Km>=s,o=r?t.target:Ne.set(...Po(n,Km).p);Sf.distanceToSquared(o)>25600&&Sf.copy(o);let a=Sf.lerp(o,1-Math.exp(-i*9)).distanceTo(t.pos);Ko.copy(Sf),$t.cam.updateMatrixWorld(),Ko.applyMatrix4($t.cam.matrixWorldInverse);let c=Ko.z>0;Ko.applyMatrix4($t.cam.projectionMatrix);let l=Ko.x,h=Ko.y;if(c){l=-l,h=-h;let f=Math.max(Math.abs(l),Math.abs(h),.001);l/=f,h/=f}l=ai(l,-.9,.9),h=ai(h,ke.touch?-.15:-.78,innerHeight<480?.4:.6),Cn.copy(ei).addScaledVector(Yc,1.6).project($t.cam);let u=Cn.y+.16;h<u&&h>Cn.y-.9&&(h+=(u-h)*ai(2-Math.abs(l-Cn.x)/.09,0,1)),e.style.display=r&&a<24?"none":"block",e.className=r?"tgt":"",e.style.transform=`translate(${Math.round((l+1)/2*innerWidth)}px,${Math.round((1-h)/2*innerHeight)}px)`,e.lastChild.textContent=`${Math.round(r?a:s-t.progS)} m`}function Ox(i){requestAnimationFrame(Ox);let t=Math.min(.1,(i-lx)/1e3);lx=i,!kx&&(Ux(t),Ie&&$t.render(_i))}var kx=!1;r0();_e.preload();(async()=>{let i=await u0("green-halt");Ie=null,await Cf("green-halt","One Way Trip"),Dx(i.meta),Pe.setSkin(fe.skin),Ix();let t=new URLSearchParams(location.search).get("room");t?Ze.open(t):Yi("home")})().catch(i=>{console.error(i),Yt("lErr").textContent||(Yt("lErr").textContent=window.DecompressionStream?"Something went wrong while loading. Reload the page to try again.":"This browser is too old for the game. Please update it.")});requestAnimationFrame(Ox);window.owt={race:Ze,get s(){return{sim:ht,screen:Me,level:Ie,D:fe}},play:wf,go:Vr,menu:Pf,gfx:$t,missile:Pe,fx:De,spot:En,setSpot:Dx,input:ke,snd:_e,step(i){Ux(i),$t.render(_i)},set manual(i){kx=i},set pilot(i){Qo=i},set frozen(i){xx=i},view(i,t){$t.cam.position.set(...i),$t.cam.lookAt(...t),$t.render(_i)}};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
