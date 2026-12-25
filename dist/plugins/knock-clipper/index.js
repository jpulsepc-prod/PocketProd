var Bt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},at=Bt,Nt=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,o),t.length),u=Math.min(this._storageCapacity()-o,l),d=l-u;return this._copy(t,0,this.storage,o,u),this._copy(t,u,this.storage,0,d),Atomics.store(this.write_ptr,0,(o+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let l=!Number.isInteger(t),u=Math.min(this._availableRead(n,o),l?t.length:t);if(l){let d=Math.min(this._storageCapacity()-n,u),h=u-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,h)}return Atomics.store(this.read_ptr,0,(n+u)%this._storageCapacity()),u}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,l,u){for(let d=0;d<u;d++)o[l+d]=t[n+d]}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=a)}return a},nt=Nt,Tt=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,l=void 0){if(l===void 0?l=a.DefaultArrayCapacity:l=Math.max(l,a.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let u=n*l;return t.getStorageForCapacity(u,o)}constructor(t,n,o,l,u=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,u===void 0?u=a.DefaultArrayCapacity:u=Math.max(u,a.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=a)}return a},Lt=Tt;var It=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent);let l=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,o,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,h)=>{let p=0;switch(d){case"wam-automation":p=a.WamAutomationEventBytes;break;case"wam-transport":p=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":p=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":p=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=p,this._encodeEventType[d]=h,this._decodeEventType[h]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,l===void 0?l=a.DefaultExtraBytesPerEvent:l=Math.max(l,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(o)?o:-1),l+=8,l}_encode(t){let n=0,{type:o,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let u=this._eventSizeBytes[o];n=this._writeHeader(u,o,l);let{data:d}=t,h=this._encodeParameterId[d.id],{value:p,normalized:b}=d;this._eventBytesView.setUint16(n,h),n+=2,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-transport":{let u=this._eventSizeBytes[o];n=this._writeHeader(u,o,l);let{data:d}=t,{currentBar:h,currentBarStarted:p,tempo:b,timeSigNumerator:k,timeSigDenominator:m,playing:i}=d;this._eventBytesView.setUint32(n,h),n+=4,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setFloat64(n,b),n+=8,this._eventBytesView.setUint8(n,k),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,i?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let u=this._eventSizeBytes[o];n=this._writeHeader(u,o,l);let{data:d}=t,{bytes:h}=d,p=0;for(;p<3;)this._eventBytesView.setUint8(n,h[p]),n+=1,p++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let u=null;if(t.type==="wam-info"){let{data:k}=t;u=new TextEncoder().encode(k.instanceId)}else{let{data:k}=t;u=k.bytes}let d=u.length,h=this._eventSizeBytes[o];n=this._writeHeader(h+d,o,l),this._eventBytesView.setUint32(n,d),n+=4;let p=n+d;p>this._eventBytesAvailable&&console.error(`Event requires ${p} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(u),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let u=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let h=this._decodeParameterId[l];return{type:n,time:o,data:{id:h,value:u,normalized:d}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let u=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let h=this._eventBytesView.getUint8(t);t+=1;let p=this._eventBytesView.getUint8(t);t+=1;let b=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:l,currentBarStarted:u,tempo:d,timeSigNumerator:h,timeSigDenominator:p,playing:b}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],u=0;for(;u<3;)l[u]=this._eventBytesView.getUint8(t),t+=1,u++;return{type:n,time:o,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let u=new Uint8Array(l);if(u.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let h={instanceId:new TextDecoder().decode(u)};return{type:n,time:o,data:h}}else return{type:n,time:o,data:{bytes:u}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,l=0,u=0;for(;u<n;){let d=t[u],h=this._encode(d),p=h.byteLength,b=0;if(o>=p)p===0?l++:b=this._rb.push(h);else break;o-=b,u++}return u-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let l=this._eventSizeView.getUint32(0),u=new Uint8Array(this._eventBytes,0,l-4);o=this._rb.pop(u),n-=o;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=a)}return a},it=It,Rt=(e,r,...a)=>{let s=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},ce=Rt,Wt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=a)}return a},Dt=Wt,zt=e=>{let r=globalThis,a=(u,d)=>d===0?u:u**1.5**-d,s=(u,d)=>d===0?u:u**1.5**d,t=(u,d,h,p=0)=>a(d===0&&h===1?u:(u-d)/(h-d)||0,p),n=(u,d,h,p=0)=>d===0&&h===1?s(u,p):s(u,p)*(h-d)+d,o=(u,d,h)=>u>=d&&u<=h;class l{constructor(d,h={}){let{type:p,label:b,defaultValue:k,minValue:m,maxValue:i,discreteStep:S,exponent:w,choices:M,units:x}=h;p===void 0&&(p="float"),b===void 0&&(b=""),k===void 0&&(k=0),M===void 0&&(M=[]),p==="boolean"||p==="choice"?(S=1,m=0,M.length?i=M.length-1:i=1):(m===void 0&&(m=0),i===void 0&&(i=1),S===void 0&&(S=0),w===void 0&&(w=0),x===void 0&&(x=""));let P=`Param config error | ${d}: `;if(m>=i)throw Error(P.concat("minValue must be less than maxValue"));if(!o(k,m,i))throw Error(P.concat("defaultValue out of range"));if(S%1||S<0)throw Error(P.concat("discreteStep must be a non-negative integer"));if(S>0&&(m%1||i%1||k%1))throw Error(P.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(p==="choice"&&!M.length)throw Error(P.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=b,this.type=p,this.defaultValue=k,this.minValue=m,this.maxValue=i,this.discreteStep=S,this.exponent=w,this.choices=M,this.units=x}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(r.AudioWorkletProcessor){let u=r.webAudioModules.getModuleScope(e);u.WamParameterInfo||(u.WamParameterInfo=l)}return l},$t=zt,Ot=e=>{let r=globalThis,a=128,s="0_0";class t{static _tables;static _tableReferences;constructor(o,l,u=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(a),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=o;this._discrete=!!d,this._N=this._discrete?0:l,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(u),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===s)return;let{id:l}=this.info,u=t._tableReferences[o];if(u){let d=u.indexOf(l);d!==-1&&u.splice(d,1),u.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,o].join("_"),u=this._tableKey,{id:d}=this.info;if(l!==u){if(t._tables[l]){let h=t._tableReferences[l];h?h.push(d):t._tableReferences[l]=[d]}else{let h=Math.abs(o);h=Math.pow(3-h,h*(h+2));let p=h===1,b=this._N,k=new Float32Array(b+1);if(p)for(let m=0;m<=b;++m)k[m]=m/b;else for(let m=0;m<=b;++m)k[m]=(m/b)**h;t._tables[l]=k,t._tableReferences[l]=[d]}this._removeTableReference(u),this._skew=o,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(o,l=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,l){if(this.done)return;let u=l-o,d=0,h=this._N-this._n;if(this._discrete||!h)d=u;else{if(h<u&&(d=Math.min(u-h,a),l-=d),l>o)if(this._inverted)for(let p=o;p<l;++p){let b=1-this._table[this._N-++this._n];this.values[p]=this._startValue+b*this._deltaValue}else for(let p=o;p<l;++p){let b=this._table[++this._n];this.values[p]=this._startValue+b*this._deltaValue}d>0&&(o=l,l+=d)}d>0&&(this.values.fill(this._endValue,o,l),this._filled+=d),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Ht=Ot,Gt=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:s}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:l,WamParameterInterpolator:u}=t;class d extends a{constructor(p){super();let{groupId:b,moduleId:k,instanceId:m,useSab:i}=p.processorOptions;if(!k)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=b,this.moduleId=k,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!i&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...p){let b=0;for(;b<p.length;)this._eventQueue.push({id:0,event:p[b]}),b++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...p){s.emitEvents(this,...p)}clearEvents(){this._eventQueue=[]}process(p,b,k){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),i=0;for(;i<m.length;){let{range:S,events:w}=m[i],[M,x]=S,P=0;for(;P<w.length;)this._processEvent(w[P]),P++;this._interpolateParameterValues(M,x),this._process(M,x,p,b,k),i++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(p=>{let b=this._parameterInfo[p];this._parameterState[p]=new l(this._parameterInfo[p]),this._parameterInterpolators[p]=new u(b,256)})}_configureSab(){let b=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(b),this._eventReader.setParameterIds(b)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:b}})}async _onMessage(p){if(p.data.request){let{id:b,request:k,content:m}=p.data,i={id:b,response:k},S=k.split("/"),w=S[0],M=S[1];if(i.content="error",w==="get")if(M==="parameterInfo"){let{parameterIds:x}=m;x.length||(x=Object.keys(this._parameterInfo));let P={},y=0;for(;y<x.length;){let v=x[y];P[v]=this._parameterInfo[v],y++}i.content=P}else if(M==="parameterValues"){let{normalized:x,parameterIds:P}=m;i.content=this._getParameterValues(x,P)}else M==="state"?i.content=this._getState():M==="compensationDelay"&&(i.content=this.getCompensationDelay());else if(w==="set"){if(M==="parameterValues"){let{parameterValues:x}=m;this._setParameterValues(x,!0),delete i.content}else if(M==="state"){let{state:x}=m;this._setState(x),delete i.content}}else if(w==="add"){if(M==="event"){let{event:x}=m;this._eventQueue.push({id:b,event:x}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(M==="events"){let x=this._eventQueue.map(P=>P.id);this.clearEvents(),i.content=x}}else if(w==="connect"){if(M==="events"){let{wamInstanceId:x,output:P}=m;this._connectEvents(x,P),delete i.content}}else if(w==="disconnect"){if(M==="events"){let{wamInstanceId:x,output:P}=m;this._disconnectEvents(x,P),delete i.content}}else if(w==="initialize"){if(M==="processor")this._initialize(),this._initialized=!0,delete i.content;else if(M==="eventSab"){let{mainToAudioEventSab:x,audioToMainEventSab:P}=m;this._audioToMainEventSab=P,this._mainToAudioEventSab=x;let y=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,y),this._eventReader=new o(n,this._mainToAudioEventSab,y),this._eventSabReady=!0,delete i.content}}this.port.postMessage(i)}else p.data.destroy&&this.destroy()}_onTransport(p){console.error("_onTransport not implemented!")}_onMidi(p){console.error("_onMidi not implemented!")}_onSysex(p){console.error("_onMidi not implemented!")}_onMpe(p){console.error("_onMpe not implemented!")}_onOsc(p){console.error("_onOsc not implemented!")}_setState(p){p.parameterValues&&this._setParameterValues(p.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(p,b){let k={};(!b||!b.length)&&(b=Object.keys(this._parameterState));let m=0;for(;m<b.length;){let i=b[m],S=this._parameterState[i];k[i]={id:i,value:p?S.normalizedValue:S.value,normalized:p},m++}return k}_setParameterValues(p,b){let k=Object.keys(p),m=0;for(;m<k.length;)this._setParameterValue(p[k[m]],b),m++}_setParameterValue(p,b){let{id:k,value:m,normalized:i}=p,S=this._parameterState[k];if(!S)return;i?S.normalizedValue=m:S.value=m;let w=this._parameterInterpolators[k];b?w.setEndValue(S.value):w.setStartValue(S.value)}_interpolateParameterValues(p,b){let k=Object.keys(this._parameterInterpolators),m=0;for(;m<k.length;)this._parameterInterpolators[k[m]].process(p,b),m++}_connectEvents(p,b){s.connectEvents(this.groupId,this.instanceId,p,b)}_disconnectEvents(p,b){if(typeof p>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,p,b)}_getProcessingSlices(){let p="add/event",{currentTime:b,sampleRate:k}=r,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((x,P)=>x.event.time-P.event.time),this._eventQueueRequiresSort=!1);let i=0;for(;i<this._eventQueue.length;){let{id:x,event:P}=this._eventQueue[i],y=P.time-b,v=y>0?Math.round(y*k):0;if(v<this._samplesPerQuantum)m[v]?m[v].push(P):m[v]=[P],x?this.port.postMessage({id:x,response:p}):this._eventSabReady?this._eventWriter.write(P):this.port.postMessage({event:P}),this._eventQueue.shift(),i=-1;else break;i++}let S=[],w=Object.keys(m);w[0]!=="0"&&(w.unshift("0"),m[0]=[]);let M=w.length-1;for(i=0;i<w.length;){let x=w[i],P=parseInt(x),y=i<M?parseInt(w[i+1]):this._samplesPerQuantum;S.push({range:[P,y],events:m[x]}),i++}return S}_processEvent(p){switch(p.type){case"wam-automation":this._setParameterValue(p.data,!0);break;case"wam-transport":this._onTransport(p.data);break;case"wam-midi":this._onMidi(p.data);break;case"wam-sysex":this._onSysex(p.data);break;case"wam-mpe":this._onMpe(p.data);break;case"wam-osc":this._onOsc(p.data);break;default:break}}_process(p,b,k,m,i){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},Ut=Gt,Te=nt(),Le=it(),st=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await ce(a,nt,r),await ce(a,it,r),await ce(a,Lt,r),await ce(a,Dt,r),await ce(a,$t,r),await ce(a,Ht,r),await ce(a,Ut,r)}constructor(e,r){let{audioContext:a,groupId:s,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:s,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let s=e[r],t="add/event",n=this._generateMessageId(),o=!1;new Promise((l,u)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{o||u()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(l=>{o=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(l=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:s,eventSab:t}=r;if(a){let{id:n,content:o}=r,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=Le.getStorageForEventCapacity(Te,n),this._audioToMainEventSab=Le.getStorageForEventCapacity(Te,n),this._eventWriter=new Le(Te,this._mainToAudioEventSab,o),this._eventReader=new Le(Te,this._audioToMainEventSab,o);let l="initialize/eventSab",u=this._generateMessageId();new Promise((d,h)=>{this._pendingResponses[u]=d,this.port.postMessage({id:u,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(p=>{this._onEvent(p)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var G=e=>Math.max(0,Math.min(1,e)),ae=(e,r,a)=>e<r?r:e>a?a:e;function he(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function ge(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>a===0?l:Math.pow(l,Math.pow(1.5,-a));if(s===0&&t===1)return G(n(r));let o=(r-s)/(t-s||1);return G(n(Number.isFinite(o)?o:0))}function Ie(e,r){let a=G(r),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=h=>s===0?h:Math.pow(h,Math.pow(1.5,s)),l=t===0&&n===1?o(a):o(a)*(n-t)+t,u=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=l;return u>0&&(d=t+Math.round((l-t)/u)*u),ae(d,t,n)}function ot(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let u=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-u)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let l=r.toFixed(o);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function qt(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function Ye(e){let r=document.createElement("span");return r.textContent=e,r}var ye=`
.pp-wgk {
  --wgk-ink: #fbf7ff;
  --wgk-ink-soft: #e0cff7;
  --wgk-line: rgba(255, 255, 255, 0.34);
  --wgk-inset: rgba(24, 8, 52, 0.32);
  --wgk-value-bg: rgba(20, 6, 44, 0.55);
  --wgk-accent: #5ce1e6;
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  padding: 15px 13px 13px;
  border-radius: 16px;
  border: 1px solid var(--wgk-line);
  color: var(--wgk-ink);
  font-family: "Space Grotesk", "Segoe UI", system-ui, sans-serif;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 0 rgba(0, 0, 0, 0.45), 0 10px 24px rgba(0, 0, 0, 0.4);
  overflow: hidden;
  box-sizing: border-box;
}
.pp-wgk *, .pp-wgk *::before, .pp-wgk *::after { box-sizing: border-box; }
.pp-wgk::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: linear-gradient(118deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.035) 16%, transparent 34%, rgba(255,255,255,0.025) 68%, transparent 82%);
  opacity: 0.7;
}
.pp-wgk--obsidian {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.014) 0 1px, rgba(0,0,0,0.06) 1px 2px, transparent 2px 4px),
    radial-gradient(120% 90% at 18% 0%, rgba(52, 78, 98, 0.24), transparent 55%),
    linear-gradient(155deg, #161b22 0%, #080a0e 46%, #10141b 78%, #06080b 100%);
  --wgk-line: rgba(255,255,255,0.09);
}
.pp-wgk--black {
  background:
    repeating-linear-gradient(0deg, rgba(255,255,255,0.012) 0 1px, rgba(0,0,0,0.07) 1px 3px),
    radial-gradient(130% 90% at 20% 0%, rgba(88, 96, 110, 0.16), transparent 50%),
    linear-gradient(160deg, #17191d 0%, #090a0c 52%, #101216 100%);
  --wgk-line: rgba(255,255,255,0.08);
}
.pp-wgk--aluminum {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.24) 0 1px, rgba(0,0,0,0.045) 1px 2px, rgba(255,255,255,0.08) 2px 3px),
    repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, rgba(0,0,0,0.025) 1px 3px),
    linear-gradient(180deg, #f0ede4 0%, #d6d2c6 27%, #bdb8aa 54%, #9f9a8c 81%, #8c887c 100%);
  --wgk-ink: #24231f;
  --wgk-ink-soft: #4f4a40;
  --wgk-line: rgba(40, 36, 28, 0.35);
  --wgk-inset: rgba(40, 36, 28, 0.16);
  --wgk-value-bg: rgba(28, 25, 20, 0.86);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.85), inset 0 -2px 4px rgba(0,0,0,0.3), 0 10px 24px rgba(0,0,0,0.4);
}
.pp-wgk--silver {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.26) 0 1px, rgba(0,0,0,0.05) 1px 2px, rgba(255,255,255,0.09) 2px 4px),
    linear-gradient(180deg, #eceff3 0%, #cdd2da 30%, #aeb5c0 61%, #8d95a2 86%, #7b8390 100%);
  --wgk-ink: #0f1c33;
  --wgk-ink-soft: #3d4d68;
  --wgk-line: rgba(12, 25, 48, 0.28);
  --wgk-inset: rgba(8, 20, 42, 0.14);
  --wgk-value-bg: rgba(9, 19, 39, 0.88);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -2px 4px rgba(0,0,0,0.32), 0 10px 24px rgba(0,0,0,0.42);
}
.pp-wgk--slate {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 1px, rgba(0,0,0,0.05) 1px 3px),
    linear-gradient(180deg, #2b333e 0%, #1a2029 40%, #10151c 100%);
  --wgk-line: rgba(255,255,255,0.09);
}
.pp-wgk--purple {
  background:
    radial-gradient(120% 100% at 15% 0%, rgba(124, 58, 237, 0.26), transparent 54%),
    radial-gradient(100% 85% at 92% 10%, rgba(34, 211, 238, 0.14), transparent 58%),
    linear-gradient(155deg, #211636 0%, #0e0a18 48%, #171126 100%);
  --wgk-line: rgba(196, 181, 253, 0.2);
}
.pp-wgk--glass {
  background:
    radial-gradient(100% 85% at 50% 0%, rgba(76, 29, 149, 0.22), transparent 62%),
    linear-gradient(180deg, rgba(15, 18, 30, 0.7), rgba(4, 6, 12, 0.92));
  --wgk-line: rgba(167, 139, 250, 0.2);
}
.pp-wgk--console {
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, rgba(0,0,0,0.05) 1px 2px, transparent 2px 4px),
    linear-gradient(180deg, #34312c 0%, #211f1c 34%, #171614 100%);
  --wgk-line: rgba(255,255,255,0.1);
}
.pp-wgk--borderless {
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  overflow: visible;
}
.pp-wgk--borderless::before { display: none; }
.pp-wgk--borderless .pp-wgk-screw { display: none; }
.pp-wgk-screw {
  position: absolute;
  z-index: 3;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f1eee6, #8c8a82 52%, #3d3a35);
  box-shadow: inset 0 1px 1px rgba(255,255,255,0.65), 0 1px 2px rgba(0,0,0,0.55);
  pointer-events: none;
  opacity: 0.85;
}
.pp-wgk-screw::after {
  content: "";
  position: absolute;
  left: 1px;
  right: 1px;
  top: 3.4px;
  height: 1.2px;
  background: rgba(25, 24, 22, 0.7);
  transform: rotate(-28deg);
}
.pp-wgk-screw--tl { top: 6px; left: 6px; }
.pp-wgk-screw--tr { top: 6px; right: 6px; }
.pp-wgk-screw--bl { bottom: 6px; left: 6px; }
.pp-wgk-screw--br { bottom: 6px; right: 6px; }
.pp-wgk-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 3px 10px;
  min-width: 0;
}
.pp-wgk-title-wrap { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 130px; }
.pp-wgk-kicker { font-size: 7.5px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: var(--wgk-ink-soft); line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pp-wgk-title { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-size: 21px; font-weight: 700; letter-spacing: 0.04em; line-height: 1.1; color: var(--wgk-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-wgk-title-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--wgk-accent); box-shadow: 0 0 10px var(--wgk-accent); }
.pp-wgk-subtitle { flex: 0 1 auto; max-width: 100%; font-size: 8px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--wgk-accent); text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.4; }
.pp-wgk-tagline { margin-top: -3px; font-size: 9px; line-height: 1.35; color: var(--wgk-ink-soft); }
.pp-wgk-body { display: flex; flex-direction: column; gap: 9px; min-width: 0; }
.pp-wgk-section { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 8px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: var(--wgk-ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-wgk-section::after { content: ""; flex: 1 1 auto; min-width: 12px; height: 1px; background: linear-gradient(90deg, var(--wgk-line), transparent); }
.pp-wgk-panel { min-width: 0; padding: 8px; border-radius: 11px; border: 1px solid var(--wgk-line); background: var(--wgk-inset); box-shadow: inset 0 1px 0 rgba(255,255,255,0.05); }
.pp-wgk-panel--navy { border-color: rgba(56, 189, 248, 0.3); background: radial-gradient(120% 120% at 20% 0%, #172b4d 0%, #0a162b 54%, #050c19 100%); color: #e2edff; box-shadow: inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -2px 6px rgba(0,0,0,0.55), 0 3px 8px rgba(0,0,0,0.35); }
.pp-wgk-grid { display: grid; grid-template-columns: repeat(var(--wgk-cols, 2), minmax(0, 1fr)); gap: var(--wgk-gap, 8px); align-items: start; min-width: 0; }
@media (max-width: 330px) {
  .pp-wgk-grid[data-narrow="true"] { grid-template-columns: repeat(var(--wgk-narrow, 1), minmax(0, 1fr)); }
}
.pp-wgk-knob { display: flex; flex-direction: column; align-items: center; gap: 3px; width: 100%; min-width: 0; user-select: none; -webkit-user-select: none; }
.pp-wgk-knob-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--wgk-ink-soft); line-height: 1.25; }
.pp-wgk-knob-stage { position: relative; width: 100%; max-width: var(--wgk-knob-size, 72px); aspect-ratio: 1 / 1; border-radius: 50%; touch-action: none; cursor: ns-resize; outline: none; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.35)); --wgk-pulse: 0; --wgk-spring: 0; }
.pp-wgk-knob-stage:focus-visible { box-shadow: 0 0 0 2px var(--wgk-accent), 0 0 12px var(--wgk-accent); }
.pp-wgk-knob-stage.is-hot { filter: drop-shadow(0 3px 4px rgba(0,0,0,0.35)) drop-shadow(0 0 calc(5px + var(--wgk-pulse, 0) * 13px) color-mix(in srgb, var(--wgk-accent) 72%, transparent)); }
.pp-wgk-knob-aura { position: absolute; inset: -9%; z-index: 0; border-radius: 50%; pointer-events: none; background: radial-gradient(circle, color-mix(in srgb, var(--wgk-accent) 72%, transparent) 0%, color-mix(in srgb, var(--wgk-accent) 34%, transparent) 42%, transparent 70%); opacity: calc(0.13 + var(--wgk-pulse, 0) * 0.72); transform: scale(calc(0.9 + var(--wgk-spring, 0) * 0.24)); filter: blur(5px); }
.pp-wgk-knob-svg { position: relative; z-index: 1; display: block; width: 100%; height: 100%; overflow: visible; }
.pp-wgk-knob-value { max-width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 5px; border-radius: 4px; background: var(--wgk-value-bg); color: var(--wgk-accent); font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 8.5px; font-weight: 700; line-height: 1.4; text-align: center; box-shadow: inset 0 1px 2px rgba(0,0,0,0.45); }
.pp-wgk-fader { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 100%; min-width: 0; user-select: none; -webkit-user-select: none; }
.pp-wgk-fader-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 8.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--wgk-ink-soft); line-height: 1.25; }
.pp-wgk-fader-stage { position: relative; width: 46px; max-width: 100%; height: var(--wgk-fader-h, 160px); border-radius: 12px; border: 1px solid var(--wgk-line); background: linear-gradient(90deg, rgba(0,0,0,0.35), rgba(255,255,255,0.04) 50%, rgba(0,0,0,0.35)); box-shadow: inset 0 2px 6px rgba(0,0,0,0.55); touch-action: none; cursor: ns-resize; outline: none; }
.pp-wgk-fader-stage:focus-visible { box-shadow: 0 0 0 2px var(--wgk-accent), inset 0 2px 6px rgba(0,0,0,0.55); }
.pp-wgk-fader-slot { position: absolute; left: 50%; top: 12px; bottom: 12px; width: 5px; margin-left: -2.5px; border-radius: 3px; background: #06080c; box-shadow: inset 0 1px 3px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.08); overflow: hidden; }
.pp-wgk-fader-fill { position: absolute; left: 0; right: 0; bottom: 0; height: 50%; border-radius: 3px; background: linear-gradient(0deg, var(--wgk-accent), color-mix(in srgb, var(--wgk-accent) 38%, #0b1220)); box-shadow: 0 0 10px var(--wgk-accent); opacity: 0.85; }
.pp-wgk-fader-ticks { position: absolute; inset: 10px 4px; pointer-events: none; background: repeating-linear-gradient(0deg, transparent 0 14px, var(--wgk-line) 14px 15px); opacity: 0.55; }
.pp-wgk-fader-thumb { position: absolute; left: 50%; width: 36px; height: 22px; margin-left: -18px; margin-bottom: -11px; bottom: 50%; border-radius: 6px; border: 1px solid rgba(255,255,255,0.28); background: linear-gradient(180deg, #f0f3f7 0%, #a9b1bc 38%, #4d5663 46%, #2a3039 62%, #6a7480 100%); box-shadow: 0 3px 7px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.65); pointer-events: none; }
.pp-wgk-fader-thumb::after { content: ""; position: absolute; left: 7px; right: 7px; top: 10px; height: 2px; border-radius: 1px; background: var(--wgk-accent); box-shadow: 0 0 7px var(--wgk-accent); }
.pp-wgk-fader-value { max-width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 5px; border-radius: 4px; background: var(--wgk-value-bg); color: var(--wgk-accent); font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 8.5px; font-weight: 700; line-height: 1.4; text-align: center; }
.pp-wgk-switch { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.pp-wgk-switch-label { font-size: 8px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: var(--wgk-ink-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pp-wgk-switch-btn { display: flex; align-items: center; justify-content: space-between; gap: 7px; width: 100%; min-width: 0; min-height: 38px; padding: 5px 8px; border-radius: 9px; border: 1px solid var(--wgk-line); background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(0,0,0,0.24)); color: var(--wgk-ink); font-family: inherit; cursor: pointer; touch-action: manipulation; box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 4px rgba(0,0,0,0.28); }
.pp-wgk-switch-btn:focus-visible { outline: 2px solid var(--wgk-accent); outline-offset: 2px; }
.pp-wgk-switch-rail { position: relative; flex: none; width: 40px; height: 21px; border-radius: 999px; background: linear-gradient(180deg, #10141b, #262d38); box-shadow: inset 0 2px 4px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.12); transition: background 140ms ease, box-shadow 140ms ease; }
.pp-wgk-switch-knob { position: absolute; top: 2px; left: 2px; width: 17px; height: 17px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffffff, #b6bdc8 55%, #535c69); box-shadow: 0 2px 4px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.8); transition: transform 140ms ease; }
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-knob { transform: translateX(19px); }
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-rail { background: color-mix(in srgb, var(--wgk-accent) 55%, #0a1320); box-shadow: inset 0 2px 4px rgba(0,0,0,0.45), 0 0 9px color-mix(in srgb, var(--wgk-accent) 48%, transparent); }
.pp-wgk-switch-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: right; font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--wgk-ink); }
.pp-wgk-btns { display: grid; grid-template-columns: repeat(var(--wgk-btn-cols, 2), minmax(0, 1fr)); gap: 4px; min-width: 0; }
.pp-wgk-btn { min-width: 0; min-height: 34px; padding: 0 4px; border-radius: 8px; border: 1px solid var(--wgk-line); background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(0,0,0,0.2)); color: var(--wgk-ink-soft); font-family: inherit; font-size: 9px; font-weight: 700; letter-spacing: 0.04em; cursor: pointer; touch-action: manipulation; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: inset 0 1px 0 rgba(255,255,255,0.09), 0 2px 4px rgba(0,0,0,0.24); }
.pp-wgk-btn:focus-visible { outline: 2px solid var(--wgk-accent); outline-offset: 1px; }
.pp-wgk-btns--pill .pp-wgk-btn { border-radius: 999px; }
.pp-wgk-btns--key .pp-wgk-btn { min-height: 31px; border-radius: 6px; font-family: "JetBrains Mono", ui-monospace, monospace; }
.pp-wgk-btns--push .pp-wgk-btn { min-height: 41px; border-radius: 5px; padding: 0 2px; font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 9.5px; letter-spacing: 0.02em; border-color: rgba(255,255,255,0.16); background: linear-gradient(180deg, #3a3f47 0%, #1c2026 45%, #0d0f12 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), 0 3px 5px rgba(0,0,0,0.55); }
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] { background: linear-gradient(180deg, color-mix(in srgb, var(--wgk-accent) 72%, #fff 8%), color-mix(in srgb, var(--wgk-accent) 52%, #000 25%)); border-color: var(--wgk-accent); color: #061018; box-shadow: inset 0 1px 0 rgba(255,255,255,0.55), 0 0 12px color-mix(in srgb, var(--wgk-accent) 55%, transparent); }
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] span { color: #061018; }
.pp-wgk-ledmeter { position: relative; display: inline-flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
.pp-wgk-reactive-wrap { position: relative; display: block; width: 100%; min-width: 0; line-height: 0; }
.pp-wgk-reactive-trail { position: absolute !important; inset: 0; width: 100% !important; height: 100% !important; pointer-events: none; mix-blend-mode: screen; background: transparent !important; border: 0 !important; box-shadow: none !important; border-radius: inherit; opacity: calc(0.46 + var(--wgk-peak, 0) * 0.3); }
.pp-wgk--live .pp-wgk-title-dot { animation: pp-wgk-dot-breathe 1.2s ease-in-out infinite; }
@keyframes pp-wgk-dot-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.35); } }
.pp-wgk-ledmeter-label { font-size: 7.5px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--wgk-ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.pp-wgk-ledmeter-track { display: flex; gap: 2px; padding: 3px; border-radius: 5px; border: 1px solid var(--wgk-line); background: rgba(0,0,0,0.46); box-shadow: inset 0 2px 5px rgba(0,0,0,0.7); }
.pp-wgk-ledmeter--vertical .pp-wgk-ledmeter-track { flex-direction: column-reverse; width: var(--wgk-led-w, 18px); }
.pp-wgk-ledmeter--vertical .pp-wgk-led { width: 100%; height: 4px; border-radius: 1px; }
.pp-wgk-ledmeter--horizontal .pp-wgk-ledmeter-track { flex-direction: row; height: var(--wgk-led-h, 14px); }
.pp-wgk-ledmeter--horizontal .pp-wgk-led { flex: 1 1 0; min-width: 2px; height: 100%; border-radius: 1px; }

/* ---- Purple Frutiger Aero skin: frosted amethyst faceplates ---- */
.pp-wgk.pp-wgk--obsidian:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--black:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--aluminum:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--silver:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--slate:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--glass:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--purple:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--console:not(.pp-wgk--borderless) {
  --wgk-ink: #fbf7ff;
  --wgk-ink-soft: #e0cff7;
  --wgk-line: rgba(255, 255, 255, 0.38);
  --wgk-inset: rgba(24, 8, 52, 0.34);
  --wgk-value-bg: rgba(18, 5, 40, 0.6);
  background:
    radial-gradient(120% 90% at 14% 0%, rgba(92, 225, 230, 0.24), transparent 52%),
    radial-gradient(110% 90% at 92% 8%, rgba(255, 110, 199, 0.22), transparent 54%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.06) 38%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(160deg, #5a2aa0 0%, #3b1869 48%, #240f4a 100%) !important;
  border: 1px solid rgba(255, 255, 255, 0.48) !important;
  color: var(--wgk-ink) !important;
  box-shadow:
    0 16px 36px rgba(12, 2, 30, 0.5),
    0 0 26px rgba(199, 125, 255, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.62),
    inset 0 -2px 10px rgba(20, 5, 44, 0.35) !important;
}
.pp-wgk::before {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.08) 24%, transparent 46%),
    radial-gradient(120% 80% at 14% 0%, rgba(92, 225, 230, 0.2), transparent 55%) !important;
  opacity: 1;
}
.pp-wgk-screw {
  background: radial-gradient(circle at 35% 30%, #ffffff, #d9b8ff 52%, #7c3aed);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.9), 0 0 8px rgba(199, 125, 255, 0.7), 0 1px 2px rgba(14, 3, 34, 0.55);
  opacity: 0.95;
}
.pp-wgk-screw::after { background: rgba(60, 24, 120, 0.65); }
.pp-wgk-kicker { color: #a9f4f7; text-shadow: 0 0 10px rgba(92, 225, 230, 0.6); }
.pp-wgk-title { color: #ffffff; text-shadow: 0 1px 12px rgba(199, 125, 255, 0.65); }
.pp-wgk-title-dot { width: 9px; height: 9px; box-shadow: 0 0 10px var(--wgk-accent), 0 0 22px rgba(199, 125, 255, 0.85); }
.pp-wgk-subtitle { color: #a9f4f7; text-shadow: 0 0 10px rgba(92, 225, 230, 0.55); }
.pp-wgk-tagline { color: #ecdfff; }
.pp-wgk-section { color: #d6c3f5; }
.pp-wgk-section::after { background: linear-gradient(90deg, rgba(92, 225, 230, 0.6), rgba(199, 125, 255, 0.3), transparent); }
.pp-wgk-panel,
.pp-wgk-panel--navy {
  border: 1px solid rgba(255, 255, 255, 0.34);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.04) 60%, rgba(255, 255, 255, 0.02) 100%),
    radial-gradient(120% 110% at 18% 0%, rgba(92, 225, 230, 0.22), transparent 56%),
    rgba(28, 10, 60, 0.5);
  color: #fbf7ff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -2px 6px rgba(14, 3, 34, 0.35), 0 4px 10px rgba(14, 3, 34, 0.25);
}
.pp-wgk-knob-label,
.pp-wgk-fader-label,
.pp-wgk-switch-label,
.pp-wgk-ledmeter-label { color: #ecdfff; text-shadow: 0 1px 4px rgba(20, 5, 44, 0.55); }
.pp-wgk-knob-stage { filter: drop-shadow(0 4px 6px rgba(10, 2, 28, 0.5)); }
.pp-wgk-knob-stage.is-hot { filter: drop-shadow(0 4px 6px rgba(10, 2, 28, 0.5)) drop-shadow(0 0 calc(6px + var(--wgk-pulse, 0) * 14px) color-mix(in srgb, var(--wgk-accent) 80%, transparent)); }
.pp-wgk-knob-value,
.pp-wgk-fader-value {
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  padding: 1px 7px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04) 50%, rgba(255, 255, 255, 0.02)), rgba(18, 5, 40, 0.62);
  color: #a9f4f7;
  text-shadow: 0 0 8px rgba(92, 225, 230, 0.65);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 2px 6px rgba(10, 2, 28, 0.35);
}
.pp-wgk-fader-stage {
  border: 1px solid rgba(255, 255, 255, 0.36);
  border-radius: 14px;
  background:
    linear-gradient(90deg, rgba(16, 5, 38, 0.72), rgba(104, 54, 178, 0.55) 50%, rgba(16, 5, 38, 0.72));
  box-shadow: inset 0 2px 7px rgba(8, 1, 24, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 6px 14px rgba(12, 2, 30, 0.35);
}
.pp-wgk-fader-slot {
  width: 7px;
  margin-left: -3.5px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(8, 1, 24, 0.85), rgba(30, 10, 66, 0.75));
  box-shadow: inset 0 1px 4px rgba(4, 0, 16, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.16);
}
.pp-wgk-fader-fill {
  border-radius: 999px;
  background: linear-gradient(0deg, var(--wgk-accent), #c77dff 55%, #ff6ec7 100%);
  box-shadow: 0 0 12px var(--wgk-accent), 0 0 20px rgba(199, 125, 255, 0.55);
  opacity: 1;
}
.pp-wgk-fader-ticks { opacity: 0.4; }
.pp-wgk-fader-thumb {
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  background: linear-gradient(180deg, #ffffff 0%, #f3e6ff 30%, #c79bff 46%, #7c3aed 54%, #a877ff 100%);
  box-shadow: 0 4px 12px rgba(14, 3, 34, 0.55), 0 0 16px rgba(199, 125, 255, 0.7), inset 0 2px 0 rgba(255, 255, 255, 0.95), inset 0 -4px 6px rgba(70, 25, 130, 0.6);
}
.pp-wgk-fader-thumb::after {
  top: 9px;
  height: 3px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 0 9px var(--wgk-accent), 0 0 16px rgba(92, 225, 230, 0.8);
}
.pp-wgk-switch-btn {
  border: 1px solid rgba(255, 255, 255, 0.42);
  border-radius: 999px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.08) 48%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(180deg, rgba(120, 68, 196, 0.6), rgba(60, 26, 122, 0.62));
  color: #ffffff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55), 0 4px 10px rgba(14, 3, 34, 0.32);
}
.pp-wgk-switch-rail {
  background: linear-gradient(180deg, rgba(10, 2, 28, 0.8), rgba(60, 26, 122, 0.7));
  box-shadow: inset 0 2px 4px rgba(4, 0, 16, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.24);
}
.pp-wgk-switch-knob {
  background: radial-gradient(circle at 35% 30%, #ffffff, #f0e2ff 55%, #c77dff);
  box-shadow: 0 2px 5px rgba(14, 3, 34, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.95);
}
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-rail {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0.02)),
    linear-gradient(180deg, #8b5cf6, #3fc8d8);
  box-shadow: inset 0 2px 4px rgba(14, 3, 34, 0.4), 0 0 14px rgba(92, 225, 230, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.45);
}
.pp-wgk-btn {
  position: relative;
  overflow: hidden;
  border-radius: 999px !important;
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.1) 46%, rgba(255, 255, 255, 0.04) 100%),
    linear-gradient(180deg, rgba(130, 76, 204, 0.64), rgba(64, 28, 128, 0.66));
  color: #fbf7ff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.58), 0 4px 10px rgba(14, 3, 34, 0.3);
}
.pp-wgk-btn:hover {
  filter: brightness(1.14);
  border-color: rgba(255, 255, 255, 0.78);
  box-shadow: 0 0 16px rgba(199, 125, 255, 0.45), 0 0 10px rgba(92, 225, 230, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.75);
}
.pp-wgk-btns--push .pp-wgk-btn {
  border-radius: 12px !important;
  border-color: rgba(255, 255, 255, 0.46);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.12) 44%, rgba(255, 255, 255, 0.04) 54%, rgba(255, 255, 255, 0.12) 100%),
    linear-gradient(180deg, #8b5cf6 0%, #5b21b6 55%, #3b1869 100%);
  color: #ffffff;
  box-shadow: 0 5px 12px rgba(14, 3, 34, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.7), inset 0 -3px 6px rgba(24, 6, 52, 0.45);
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.16) 44%, rgba(255, 255, 255, 0.05) 54%, rgba(255, 255, 255, 0.16) 100%),
    linear-gradient(180deg, #c77dff 0%, #7c3aed 46%, #3fc8d8 100%);
  border-color: rgba(255, 255, 255, 0.85);
  color: #ffffff;
  box-shadow: 0 0 18px rgba(92, 225, 230, 0.6), 0 0 26px rgba(199, 125, 255, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] span { color: #ffffff; }
.pp-wgk-ledmeter-track {
  border: 1px solid rgba(255, 255, 255, 0.34);
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(14, 4, 34, 0.72), rgba(48, 20, 94, 0.55));
  box-shadow: inset 0 2px 5px rgba(6, 1, 18, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.pp-wgk-ledmeter--vertical .pp-wgk-led,
.pp-wgk-ledmeter--horizontal .pp-wgk-led { border-radius: 999px; }
.pp-wgk-reactive-trail { mix-blend-mode: screen; opacity: calc(0.55 + var(--wgk-peak, 0) * 0.3); }

/* ---- Built-in plugin preset bar (Purple Frutiger Aero) ---- */
.pp-wgk-presetbar {
  flex: 1 0 100%;
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  padding: 4px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.08) 46%, rgba(255, 255, 255, 0.03) 100%),
    linear-gradient(180deg, rgba(92, 225, 230, 0.22), rgba(59, 24, 105, 0.6));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 4px 12px rgba(10, 2, 28, 0.35);
}
.pp-wgk-presetbar[hidden] { display: none; }
.pp-wgk-preset-arrow {
  flex: none;
  width: 27px;
  height: 27px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.62);
  background:
    radial-gradient(circle at 35% 26%, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.18) 38%, transparent 60%),
    linear-gradient(180deg, rgba(199, 125, 255, 0.92), rgba(92, 60, 168, 0.92) 52%, rgba(46, 18, 96, 0.95));
  color: #ffffff;
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  text-shadow: 0 1px 3px rgba(20, 5, 44, 0.7);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.78), 0 2px 6px rgba(10, 2, 28, 0.42);
}
.pp-wgk-preset-arrow:hover,
.pp-wgk-preset-save:hover,
.pp-wgk-preset-confirm:hover,
.pp-wgk-preset-cancel:hover { filter: brightness(1.14); }
.pp-wgk-preset-arrow:focus-visible,
.pp-wgk-preset-save:focus-visible,
.pp-wgk-preset-confirm:focus-visible,
.pp-wgk-preset-cancel:focus-visible,
.pp-wgk-preset-select:focus-visible { outline: 2px solid var(--wgk-accent); outline-offset: 1px; }
.pp-wgk-preset-pick { position: relative; flex: 1 1 auto; min-width: 0; display: flex; align-items: center; }
.pp-wgk-preset-select {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  min-width: 0;
  height: 27px;
  padding: 0 22px 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.42);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0.05) 52%, rgba(255, 255, 255, 0.02)),
    rgba(18, 5, 40, 0.62);
  color: #a9f4f7;
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-overflow: ellipsis;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 -1px 2px rgba(8, 1, 24, 0.4);
  text-shadow: 0 0 8px rgba(92, 225, 230, 0.55);
}
.pp-wgk-preset-select option,
.pp-wgk-preset-select optgroup { background: #2a1150; color: #fbf7ff; font-weight: 600; }
.pp-wgk-preset-pick::after {
  content: "\\25BE";
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  font-size: 9px;
  color: #e9d5ff;
  text-shadow: 0 0 6px rgba(199, 125, 255, 0.8);
}
.pp-wgk-preset-save {
  flex: none;
  height: 27px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.1) 48%, rgba(255, 255, 255, 0.03)),
    linear-gradient(180deg, #ff8fd6 0%, #d946ef 46%, #7c3aed 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  text-shadow: 0 1px 3px rgba(70, 15, 100, 0.6);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 3px 8px rgba(14, 3, 34, 0.4), 0 0 12px rgba(255, 110, 199, 0.32);
}
.pp-wgk-preset-save[data-state="saved"] { filter: brightness(1.22); }
.pp-wgk-preset-form { flex: 1 0 100%; display: flex; align-items: center; gap: 5px; min-width: 0; }
.pp-wgk-preset-form[hidden] { display: none; }
.pp-wgk-preset-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 27px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background: rgba(18, 5, 40, 0.68);
  color: #ffffff;
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  outline: none;
  box-shadow: inset 0 2px 4px rgba(8, 1, 24, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.pp-wgk-preset-input::placeholder { color: rgba(224, 207, 247, 0.6); }
.pp-wgk-preset-input:focus-visible { border-color: var(--wgk-accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--wgk-accent) 45%, transparent), inset 0 2px 4px rgba(8, 1, 24, 0.5); }
.pp-wgk-preset-confirm,
.pp-wgk-preset-cancel {
  flex: none;
  height: 27px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  color: #ffffff;
  cursor: pointer;
  touch-action: manipulation;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.05)),
    linear-gradient(180deg, rgba(130, 76, 204, 0.8), rgba(64, 28, 128, 0.85));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 2px 6px rgba(10, 2, 28, 0.4);
}
.pp-wgk-preset-confirm {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.08)),
    linear-gradient(180deg, #8b5cf6, #3fc8d8);
  border-color: rgba(255, 255, 255, 0.7);
}
@media (max-width: 330px) {
  .pp-wgk-preset-save { padding: 0 8px; }
}

/* ---- FL Studio skin: graphite faceplates, tangerine and lime LEDs ---- */
.pp-wgk { --wgk-accent: #FF8800 !important; --wgk-lime: #4ADE80; }
.pp-wgk input[type="range"] { accent-color: #FF8800; }
.pp-wgk.pp-wgk--obsidian:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--black:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--aluminum:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--silver:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--slate:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--glass:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--purple:not(.pp-wgk--borderless),
.pp-wgk.pp-wgk--console:not(.pp-wgk--borderless) {
  --wgk-ink: #E3E8EC;
  --wgk-ink-soft: #9AA5AE;
  --wgk-line: #111315;
  --wgk-inset: #1F2326;
  --wgk-value-bg: #15181A;
  border-radius: 3px !important;
  background: linear-gradient(180deg, #30363B 0%, #262B2F 44%, #23272B 46%, #1C2023 100%) !important;
  border: 1px solid #111315 !important;
  color: var(--wgk-ink) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 0 rgba(0, 0, 0, 0.55), 0 8px 20px rgba(0, 0, 0, 0.45) !important;
}
.pp-wgk .pp-wgk-body canvas,
.pp-wgk canvas {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: #0B0D0E !important;
  box-shadow: inset 0 2px 7px rgba(0, 0, 0, 0.8), 0 1px 0 rgba(255, 255, 255, 0.05) !important;
}
.pp-wgk .pp-wgk-reactive-wrap {
  border-radius: 3px;
  overflow: hidden;
}
.pp-wgk canvas.pp-wgk-reactive-trail {
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}
.pp-wgk::before { background: none !important; opacity: 0 !important; }
.pp-wgk-screw { display: none !important; }
.pp-wgk-kicker { color: #FFB259 !important; text-shadow: none !important; letter-spacing: 0.16em; }
.pp-wgk-title { color: #F2F5F7 !important; text-shadow: none !important; }
.pp-wgk-title-dot { width: 8px !important; height: 8px !important; background: #4ADE80 !important; box-shadow: 0 0 8px rgba(74, 222, 128, 0.75) !important; }
.pp-wgk-subtitle { color: #FFB259 !important; text-shadow: none !important; }
.pp-wgk-tagline { color: #9AA5AE !important; }
.pp-wgk-section { color: #A7B0B8 !important; text-shadow: none !important; }
.pp-wgk-section::after { background: linear-gradient(90deg, #3A4147, transparent) !important; }
.pp-wgk-panel,
.pp-wgk-panel--navy {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: #15181A !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.6) !important;
}
.pp-wgk-knob-label,
.pp-wgk-fader-label,
.pp-wgk-switch-label,
.pp-wgk-ledmeter-label { color: #A7B0B8 !important; text-shadow: none !important; }
.pp-wgk-knob-stage { filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5)) !important; }
.pp-wgk-knob-value,
.pp-wgk-fader-value {
  border: 1px solid #111315 !important;
  border-radius: 2px !important;
  background: #101214 !important;
  color: #4ADE80 !important;
  text-shadow: 0 0 6px rgba(74, 222, 128, 0.35) !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.pp-wgk-fader-stage {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: linear-gradient(90deg, #0B0D0E, #23282C 50%, #0B0D0E) !important;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.8) !important;
}
.pp-wgk-fader-slot {
  border-radius: 2px !important;
  background: #101214 !important;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.9) !important;
}
.pp-wgk-fader-fill {
  border-radius: 1px !important;
  background: linear-gradient(0deg, #FF8800, #FFB259) !important;
  box-shadow: none !important;
  opacity: 1 !important;
}
.pp-wgk-fader-ticks { opacity: 0.35 !important; }
.pp-wgk-fader-thumb {
  border-radius: 2px !important;
  border: 1px solid #0B0D0E !important;
  background: linear-gradient(180deg, #79828B 0%, #4C555D 44%, #2B3035 52%, #3A4148 100%) !important;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.3) !important;
}
.pp-wgk-fader-thumb::after {
  top: 50% !important;
  height: 2px !important;
  margin-top: -1px;
  border-radius: 1px !important;
  background: #FF8800 !important;
  box-shadow: 0 0 4px rgba(255, 136, 0, 0.7) !important;
}
.pp-wgk-switch-btn {
  border: 1px solid #111315 !important;
  border-radius: 3px !important;
  background: linear-gradient(180deg, #3A4148, #2A2F34) !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
}
.pp-wgk-switch-rail {
  border-radius: 2px !important;
  background: #101214 !important;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.8) !important;
}
.pp-wgk-switch-knob {
  border-radius: 1px !important;
  background: radial-gradient(circle at 35% 30%, #ffffff, #b6bdc8 55%, #535c69) !important;
}
.pp-wgk-switch-btn[aria-checked="true"] .pp-wgk-switch-rail {
  background: #4ADE80 !important;
  box-shadow: 0 0 8px rgba(74, 222, 128, 0.6) !important;
}
.pp-wgk-btn {
  border-radius: 3px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #3E464D 0%, #32383E 50%, #2A2F34 100%) !important;
  color: #DDE3E8 !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.4) !important;
}
.pp-wgk-btn:hover {
  filter: brightness(1.12) !important;
  border-color: #111315 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
}
.pp-wgk-btns--push .pp-wgk-btn {
  border-radius: 2px !important;
  border-color: #111315 !important;
  background: linear-gradient(180deg, #3E464D 0%, #32383E 50%, #2A2F34 100%) !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.4) !important;
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] {
  background: linear-gradient(180deg, #FFA033 0%, #FF8800 55%, #E07400 100%) !important;
  border-color: #111315 !important;
  color: #1B1205 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 8px rgba(255, 136, 0, 0.45) !important;
}
.pp-wgk-btns--push .pp-wgk-btn[aria-pressed="true"] span { color: #1B1205 !important; }
.pp-wgk-btns:not(.pp-wgk-btns--push) .pp-wgk-btn[aria-pressed="true"] {
  background: linear-gradient(180deg, #FFA033 0%, #FF8800 55%, #E07400 100%) !important;
  border-color: #111315 !important;
  color: #1B1205 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 8px rgba(255, 136, 0, 0.4) !important;
}
.pp-wgk-btns:not(.pp-wgk-btns--push) .pp-wgk-btn[aria-pressed="true"] span { color: #1B1205 !important; }
.pp-wgk-ledmeter-track {
  border: 1px solid #111315 !important;
  border-radius: 2px !important;
  background: #101214 !important;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.8) !important;
}
.pp-wgk-ledmeter--vertical .pp-wgk-led,
.pp-wgk-ledmeter--horizontal .pp-wgk-led { border-radius: 1px !important; }
.pp-wgk-presetbar {
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  padding: 3px 4px !important;
  background: linear-gradient(180deg, #2E3338 0%, #23272B 100%) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 1px 2px rgba(0, 0, 0, 0.45) !important;
}
.pp-wgk-preset-arrow {
  width: 25px !important;
  height: 25px !important;
  border-radius: 50% !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #3E454C, #2A2F34) !important;
  color: #FFB259 !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 1px 2px rgba(0, 0, 0, 0.45) !important;
}
.pp-wgk-preset-arrow:hover {
  background: linear-gradient(180deg, #FFA033, #E07400) !important;
  color: #1B1205 !important;
}
.pp-wgk-preset-select {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #171A1C, #101214) !important;
  color: #E3E8EC !important;
  padding: 0 22px 0 11px !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.75), 0 1px 0 rgba(255, 255, 255, 0.05) !important;
}
.pp-wgk-preset-select:focus-visible {
  outline: 2px solid #FF8800 !important;
  outline-offset: 1px;
}
.pp-wgk-preset-pick { border-radius: 999px; overflow: hidden; }
.pp-wgk-preset-select option,
.pp-wgk-preset-select optgroup { background: #282D32 !important; color: #E3E8EC !important; }
.pp-wgk-preset-pick::after { color: #FF8800 !important; text-shadow: none !important; }
.pp-wgk-preset-save {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #FFA033 0%, #FF8800 52%, #E07400 100%) !important;
  color: #1B1205 !important;
  text-shadow: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 8px rgba(255, 136, 0, 0.3) !important;
}
.pp-wgk-preset-input {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: #101214 !important;
  color: #ffffff !important;
  padding: 0 11px !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6) !important;
}
.pp-wgk-preset-input::placeholder { color: #7B868E !important; }
.pp-wgk-preset-confirm,
.pp-wgk-preset-cancel {
  height: 25px !important;
  border-radius: 999px !important;
  border: 1px solid #111315 !important;
  background: linear-gradient(180deg, #3E464D, #2A2F34) !important;
  color: #E3E8EC !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
}
.pp-wgk-preset-confirm { background: linear-gradient(180deg, #FFA033, #E07400) !important; color: #1B1205 !important; }
`,lt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ve="#FF8800",mt="#FFB259",De="#4ADE80",Kt="#FF4D3D",jt="#FFC83D";function xe(e,r,a,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function bt(e,r,a,s,t){let n=xe(e,r,a,s),o=xe(e,r,a,t),l=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${l} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function Yt(e,r,a,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=lt[e]||lt.obsidian,l=-135+G(t)*270,u=xe(50,50,39.6,l),d=xe(50,50,45.2,l),h=[];for(let p=0;p<=12;p++){let b=-135+270*p/12,k=p%2===0,m=xe(50,50,k?45.5:46.2,b),i=xe(50,50,k?49:48.2,b);h.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${i.x.toFixed(2)}" y2="${i.y.toFixed(2)}" stroke="rgba(210,218,224,${k?.7:.36})" stroke-width="${k?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${s}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${o[0]}"/>
        <stop offset="46%" stop-color="${o[1]}"/>
        <stop offset="100%" stop-color="${o[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${s}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${s}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${ve}"/>
        <stop offset="62%" stop-color="${mt}"/>
        <stop offset="100%" stop-color="${De}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${h.join("")}</g>
    <path d="${bt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${u.x.toFixed(2)}" y1="${u.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${De}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${De}"/>
    </g>
  `,n}var Qt="riffbox-studio",Jt=3,$e="kv",Re=null;function ft(){return Re||(Re=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=s=>{r||(r=!0,e(s))};try{let s=indexedDB.open(Qt,Jt);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>a(s.result),s.onerror=()=>a(null),s.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),Re)}function Xe(e){return`pluginUserPresets:${e}`}function wt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,s]of Object.entries(e)){let t=Number(s);a&&Number.isFinite(t)&&(r[a]=t)}return r}function kt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${s}`,u=l,d=1;for(;a.has(u);)d+=1,u=`${l}-${d}`;a.add(u);let h=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:u,name:o,createdAt:h,values:wt(n.values)})}return r}function xt(e){return`riffbox:${Xe(e)}`}function qe(e){try{let r=window.localStorage.getItem(xt(e));return r?kt(JSON.parse(r)):[]}catch{return[]}}function We(e,r){try{return window.localStorage.setItem(xt(e),JSON.stringify(r)),!0}catch{return!1}}async function Xt(e){let r=await ft();return r?new Promise(a=>{try{let s=r.transaction($e,"readonly").objectStore($e).get(Xe(e));s.onsuccess=()=>a(kt(s.result)),s.onerror=()=>a(qe(e))}catch{a(qe(e))}}):qe(e)}async function Zt(e,r){let a=await ft();return a?new Promise(s=>{try{let t=a.transaction($e,"readwrite");t.objectStore($e).put(JSON.parse(JSON.stringify(r)),Xe(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(We(e,r)),t.onabort=()=>s(We(e,r))}catch{s(We(e,r))}}):We(e,r)}var pt=new WeakMap,Ae=null,ct=0;function er(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=Ae;return r&&!r.node?(r.node=e,pt.set(e,r),Ae=null,r):pt.get(e)??null}function tr(e,r){if(!e)return;let a=er(e);a&&a.addControl(r)}function rr(e){let r=[],a=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:wt(s.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function ar(e,r,a){let s=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=rr(a.presets),n=[],o=[],l="__custom",u=!1,d=!1,h="",p=document.createElement("div");p.className="pp-wgk-presetbar",p.setAttribute("role","group"),p.setAttribute("aria-label","Plugin presets");let b=document.createElement("button");b.type="button",b.className="pp-wgk-preset-arrow pp-wgk-preset-prev",b.textContent="\u25C0",b.title="Previous preset",b.setAttribute("aria-label","Previous preset");let k=document.createElement("button");k.type="button",k.className="pp-wgk-preset-arrow pp-wgk-preset-next",k.textContent="\u25B6",k.title="Next preset",k.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let i=document.createElement("select");i.className="pp-wgk-preset-select",i.setAttribute("aria-label","Preset"),i.title="Choose a factory or user preset",m.appendChild(i);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),p.append(b,m,k,S);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let M=document.createElement("input");M.type="text",M.className="pp-wgk-preset-input",M.maxLength=32,M.placeholder="Preset name",M.setAttribute("aria-label","New preset name"),M.autocomplete="off",M.spellcheck=!1;let x=document.createElement("button");x.type="submit",x.className="pp-wgk-preset-confirm",x.textContent="Save";let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-cancel",P.textContent="Cancel",w.append(M,x,P),r.append(p,w);let y=()=>[...t.map((g,f)=>({key:`f:${f}`,kind:"factory",name:g.name,values:g.values})),...n.map(g=>({key:`u:${g.id}`,kind:"user",name:g.name,values:g.values}))],v=()=>{let g=new Set,f=[];for(let _ of o)g.has(_.paramId)||(g.add(_.paramId),f.push(_));return f},B=()=>{let g={};for(let f of v()){let _=f.getValue();Number.isFinite(_)&&(g[f.paramId]=_)}return g},I=(g,f)=>Object.prototype.hasOwnProperty.call(g,f.paramId)&&Number.isFinite(g[f.paramId])?g[f.paramId]:f.defaultValue,D=g=>{let f=v();if(f.length===0)return!1;for(let _ of f){let N=_.getValue(),C=I(g.values,_);if(!Number.isFinite(N)||Math.abs(N-C)>Math.max(1e-4,Math.abs(C)*5e-4))return!1}return!0},c=()=>{let g=JSON.stringify([t.map(f=>f.name),n.map(f=>[f.id,f.name])]);if(g!==h){h=g,i.innerHTML="";let f=document.createElement("option");f.value="__custom",f.textContent="Custom",f.disabled=!0,i.appendChild(f);let _=document.createElement("optgroup");_.label="Factory Presets",t.forEach((C,$)=>{let te=document.createElement("option");te.value=`f:${$}`,te.textContent=C.name,_.appendChild(te)}),i.appendChild(_);let N=document.createElement("optgroup");if(N.label="User Saved Presets",n.length===0){let C=document.createElement("option");C.value="__none",C.textContent="No saved presets yet",C.disabled=!0,N.appendChild(C)}else n.forEach(C=>{let $=document.createElement("option");$.value=`u:${C.id}`,$.textContent=C.name,N.appendChild($)});i.appendChild(N)}i.value=l,i.value!==l&&(i.value="__custom")},H=()=>{if(d||u)return;let f=y().find(_=>D(_));l=f?f.key:"__custom",c()},A=(g,f,_)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:g,presetKind:f,values:{..._}}}))}catch{}},T=g=>{d=!0;try{let f=new Map;for(let _ of v())f.set(_.paramId,I(g.values,_));for(let _ of o){let N=f.get(_.paramId);if(N!==void 0)try{_.apply(N)}catch{}}}finally{d=!1}l=g.key,c(),A(g.name,g.kind,B())},z=g=>{let f=y();if(f.length===0)return;let _=f.findIndex($=>$.key===l),N=_<0?g>0?0:f.length-1:(_+g+f.length)%f.length;T(f[N]);let C=i.value;i.value=C};b.addEventListener("click",()=>z(-1)),k.addEventListener("click",()=>z(1)),i.addEventListener("change",()=>{let g=y().find(f=>f.key===i.value);g?T(g):c()});let ne="",ee=()=>{let g=y().find(_=>_.key===l),f=`My Preset ${n.length+1}`;g&&g.name.toLowerCase()!=="init"&&(f=`${g.name} Custom`),n.some(_=>_.name.toLowerCase()===f.toLowerCase())&&(f=`My Preset ${n.length+1}`),ne=f,M.value=f,w.hidden=!1,window.setTimeout(()=>{try{M.focus({preventScroll:!0}),M.select()}catch{}},0)},K=()=>{w.hidden=!0},U=(g,f)=>{S.textContent=g,S.dataset.state=f?"saved":"error",window.setTimeout(()=>{u||(S.textContent="+ Save",delete S.dataset.state)},1300)},ie=async()=>{let g=M.value.trim().slice(0,32)||ne||`My Preset ${n.length+1}`,f=B(),_=n.find($=>$.name.toLowerCase()===g.toLowerCase()),N="";if(_)_.values=f,_.createdAt=Date.now(),N=`u:${_.id}`;else{ct+=1;let $=`p${Date.now().toString(36)}${ct.toString(36)}`;n.push({id:$,name:g,values:f,createdAt:Date.now()}),N=`u:${$}`}let C=await Zt(s,n);u||(K(),l=N,c(),U(C?"Saved":"Save failed",C),A(g,"user",f))};S.addEventListener("click",()=>{if(!w.hidden){K();return}ee()}),P.addEventListener("click",()=>{K();try{S.focus({preventScroll:!0})}catch{}}),M.addEventListener("keydown",g=>{g.key==="Escape"&&(g.preventDefault(),K())}),w.addEventListener("submit",g=>{g.preventDefault(),ie()});let se=()=>{window.setTimeout(H,0)};e.addEventListener("pointerup",se),e.addEventListener("keyup",se),e.addEventListener("wheel",()=>window.setTimeout(H,30),{passive:!0});let oe={node:null,element:p,addControl:g=>{o.push(g)}};return Ae=oe,c(),(async()=>{let g=await Xt(s);if(u)return;n=g;let f=y();l.startsWith("u:")&&!f.some(_=>_.key===l)&&(l="__custom"),c(),H()})(),{element:p,destroy:()=>{u=!0,Ae===oe&&(Ae=null),e.removeEventListener("pointerup",se),e.removeEventListener("keyup",se)}}}function vt(e){he("pp-wgk-base",ye);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let h of["tl","tr","bl","br"]){let p=document.createElement("span");p.className=`pp-wgk-screw pp-wgk-screw--${h}`,r.appendChild(p)}let a=document.createElement("div");a.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let h=document.createElement("span");h.className="pp-wgk-kicker",h.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(h)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),s.appendChild(t),a.appendChild(s),e.subtitle){let h=Ye(e.subtitle);h.className="pp-wgk-subtitle",a.appendChild(h)}let l=ar(r,a,e);r.appendChild(a);let u=null;e.tagline&&(u=document.createElement("div"),u.className="pp-wgk-tagline",u.textContent=e.tagline,r.appendChild(u));let d=document.createElement("div");return d.className="pp-wgk-body",r.appendChild(d),{root:r,body:d,header:a,titleEl:t,taglineEl:u,presetBar:l.element}}function yt(e=2,r={}){he("pp-wgk-base",ye);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function _t(e){he("pp-wgk-base",ye);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}function Et(e=""){he("pp-wgk-base",ye);let r=document.createElement("div");return r.className=`pp-wgk-panel${e?` ${e}`:""}`,r}var Ke=0;function nr(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function ir(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function Mt(e,r,a,s={}){he("pp-wgk-base",ye),Ke+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Ke}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||ve,o=s.size||70,l=s.cap||"obsidian",u=s.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":mt),d=t.label||t.id,h=document.createElement("div");if(h.className="pp-wgk-knob",h.style.setProperty("--wgk-knob-size",`${o}px`),h.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let A=Ye(d.toUpperCase());A.className="pp-wgk-knob-label",A.title=d,h.appendChild(A)}let p=document.createElement("div");p.className="pp-wgk-knob-stage",p.tabIndex=0,p.setAttribute("role","slider"),p.setAttribute("aria-label",d);let b=ge(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),k=Yt(l,n,u,Ke,b);p.appendChild(k),h.appendChild(p);let m=null;s.showValue!==!1&&(m=Ye(""),m.className="pp-wgk-knob-value",h.appendChild(m));let i=k.querySelector(".pp-wgk-knob-arc"),S=k.querySelector(".pp-wgk-knob-arc-glow"),w=k.querySelector(".pp-wgk-knob-pointer"),M=document.createElement("span");M.className="pp-wgk-knob-aura",M.setAttribute("aria-hidden","true"),p.insertBefore(M,k),e&&cr(e,h,p,S,i,n);let x=Number(t.minValue),P=Number(t.maxValue),y=Number(t.defaultValue),v=Ie(t,ge(t,Number.isFinite(a)?a:y)),B=()=>{let A=ge(t,v),T=-135+A*270;if(i&&S)if(A>.004){let z=bt(50,50,41.5,-135,T);i.setAttribute("d",z),S.setAttribute("d",z),i.style.opacity="1",S.style.opacity="0.7"}else i.setAttribute("d",""),S.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${T.toFixed(2)} 50 50)`),m&&(m.textContent=ot(t,v)),p.setAttribute("aria-valuemin",String(x)),p.setAttribute("aria-valuemax",String(P)),p.setAttribute("aria-valuenow",String(v)),p.setAttribute("aria-valuetext",ot(t,v))},I=(A,T=!1)=>{if(!Number.isFinite(A))return;let z=Ie(t,ge(t,A));if(!T&&Math.abs(z-v)<1e-12){B();return}v=z,B(),T&&(s.onInput?s.onInput(v):qt(e,t.id,v),ir(h,t.id,v))},D=(A,T=!1)=>I(Ie(t,G(A)),T),c=null;p.addEventListener("pointerdown",A=>{if(!(A.button!==void 0&&A.button!==0)){c={pointerId:A.pointerId,startY:A.clientY,startNorm:ge(t,v)};try{p.setPointerCapture(A.pointerId)}catch{}p.style.cursor="grabbing",p.focus({preventScroll:!0}),A.preventDefault()}}),p.addEventListener("pointermove",A=>{if(!c||c.pointerId!==A.pointerId)return;let T=A.shiftKey?480:150;D(c.startNorm+(c.startY-A.clientY)/T,!0)});let H=A=>{!c||A&&c.pointerId!==A.pointerId||(c=null,p.style.cursor="ns-resize")};return p.addEventListener("pointerup",H),p.addEventListener("pointercancel",H),p.addEventListener("lostpointercapture",H),p.addEventListener("wheel",A=>{A.preventDefault();let T=ge(t,v),z=(A.deltaY<0?1:-1)*(A.shiftKey?.008:.025);D(T+z,!0)},{passive:!1}),p.addEventListener("dblclick",()=>I(y,!0)),p.addEventListener("keydown",A=>{let T=ge(t,v);if(A.key==="ArrowUp"||A.key==="ArrowRight")T+=A.shiftKey?.1:.02;else if(A.key==="ArrowDown"||A.key==="ArrowLeft")T-=A.shiftKey?.1:.02;else if(A.key==="PageUp")T+=.1;else if(A.key==="PageDown")T-=.1;else if(A.key==="Home")T=0;else if(A.key==="End")T=1;else return;A.preventDefault(),D(T,!0)}),e&&tr(e,{paramId:t.id,getValue:()=>v,apply:A=>I(A,!0),defaultValue:y}),nr(h,t.id,A=>I(A,!1)),B(),{el:h,info:t,getValue:()=>v,setValue:I,setFromCode:A=>{Number.isFinite(A)&&(v=Ie(t,ge(t,A)),B())}}}function St(e={}){he("pp-wgk-base",ye);let r=Math.max(2,e.segments||16),a=e.orientation||"vertical",s=e.accent||ve,t=e.warn||jt,n=e.hot||Kt,o=document.createElement("div");o.className=`pp-wgk-ledmeter pp-wgk-ledmeter--${a}`;let l=document.createElement("div");l.className="pp-wgk-ledmeter-label",l.textContent=e.label||"VU";let u=document.createElement("div");u.className="pp-wgk-ledmeter-track",a==="vertical"?u.style.setProperty("--wgk-led-w",`${e.width||18}px`):u.style.setProperty("--wgk-led-h",`${e.height||14}px`);let d=[];for(let k=0;k<r;k++){let m=document.createElement("span");m.className="pp-wgk-led",m.style.background="rgba(255,255,255,0.12)",u.appendChild(m),d.push(m)}o.append(l,u);let h={level:-1,peak:-1},p=(k,m=0)=>{o.dataset.ppSet=String(Pt());let i=G(Number.isFinite(k)?k:0),S=G(Number.isFinite(m)?m:0);if(Math.abs(i-h.level)<.004&&Math.abs(S-h.peak)<.004)return;h.level=i,h.peak=S;let w=Math.round(i*r),M=S>.01?ae(Math.round(S*r)-1,0,r-1):-1;for(let x=0;x<r;x++){let P=d[x],y=(x+.5)/r,v=y>.86?n:y>.66?t:s,B=x<w,I=x===M&&x>=w;B?(P.style.background=v,P.style.boxShadow=`0 0 6px ${v}`,P.style.opacity="1"):I?(P.style.background="#fff5f7",P.style.boxShadow=`0 0 6px ${v}`,P.style.opacity="1"):(P.style.background="rgba(255,255,255,0.12)",P.style.boxShadow="none",P.style.opacity="1")}};p(0,0);let b={el:o,set:p};return At.set(o,b),b}var we=32,Y=64,dt=new WeakMap;function Pt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function ut(e,r=0,a=1){let s=Number(e);return Number.isFinite(s)?ae(s,r,a):r}function gt(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(we),wave:new Float32Array(Y),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function sr(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let s=r.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(a=s)}}catch{}if(!a)try{let s=r&&r.context;if(s&&typeof s.createAnalyser=="function"&&typeof r.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function or(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,s=null;try{a&&typeof a.getMeterState=="function"&&(s=a.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let u of o){let d=Number(s[u]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let u of l){let d=Number(s[u]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=ut(t),e.meterPeak=ut(n)}function lr(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let s=e.lastSample>0?ae((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,sr(e),or(e,r);let t=0,n=0,o=0,l=0,u=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,M=0,x=0;for(let y=0;y<w.length;y++){let v=w[y];M+=v*v;let B=v<0?-v:v;B>x&&(x=B)}t=Math.sqrt(M/Math.max(1,w.length)),n=x;let P=Math.max(1,Math.floor(w.length/Y));for(let y=0;y<Y;y++)a.wave[y]=ae(w[Math.min(w.length-1,y*P)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,M=0,x=0;for(let y=0;y<w.length;y++){let v=(w[y]-128)/128;M+=v*v;let B=v<0?-v:v;B>x&&(x=B)}t=Math.sqrt(M/Math.max(1,w.length)),n=x;let P=Math.max(1,Math.floor(w.length/Y));for(let y=0;y<Y;y++)a.wave[y]=ae(((w[Math.min(w.length-1,y*P)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let w=e.freq.length,M=Math.max(2,Math.floor(w*.06)),x=Math.max(M+1,Math.floor(w*.28)),P=Math.max(x+1,Math.floor(w*.82)),y=(v,B)=>{let I=0,D=Math.min(w,B);for(let c=v;c<D;c++)I+=e.freq[c];return D>v?I/(D-v)/255:0};o=y(1,M),l=y(M,x),u=y(x,P);for(let v=0;v<we;v++){let B=v/we,I=(v+1)/we,D=Math.max(1,Math.floor(1+Math.pow(B,1.8)*(w-2))),c=Math.max(D+1,Math.floor(1+Math.pow(I,1.8)*(w-2))),H=0;for(let A=D;A<Math.min(w,c);A++)H=Math.max(H,e.freq[A]);a.spectrum[v]=Math.pow(H/255,.82)}}}catch{}let h=G(Math.max(t*2.8,e.meterLevel));n=G(Math.max(n*1.35,e.meterPeak,h*.82));let p=h>.014||n>.03;if(!d)for(let w=0;w<we;w++){let M=p?n*Math.pow(1-w/we,.8)*(.55+.45*Math.sin(r*.004+w*.7)):0;a.spectrum[w]+=(Math.max(0,M)-a.spectrum[w])*.25}let b=ae(s*28,.05,.7),k=ae(s*6.5,.02,.25);a.level+=(h-a.level)*(h>a.level?b:k),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-s*5.2)),a.bass+=(G(o*1.25)-a.bass)*(o>a.bass?.45:.16),a.mid+=(G(l*1.2)-a.mid)*(l>a.mid?.45:.16),a.high+=(G(u*1.35)-a.high)*(u>a.high?.45:.16),a.active=p,a.time=r/1e3,e.slowLevel+=(h-e.slowLevel)*(h>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let i=G(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));a.transient=i,i>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,i*1.15)),e.springVel+=i*6.5),e.kick*=Math.exp(-s*4.8);let S=p?a.level*.55+a.peak*.65:0;return e.springVel+=(S-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=G(Math.max(e.kick,e.spring*.55)),a}function pr(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=gt(e);return a.triedAnalyser=!0,a}let r=dt.get(e);return r||(r=gt(e),dt.set(e,r)),r}function Oe(e){let r=pr(e);return lr(r,Pt())}var Pe=[],At=new WeakMap,ht=new WeakMap,Qe=new WeakMap,Ce=0,ze=0;function cr(e,r,a,s,t,n){Pe.push({node:e,el:r,stage:a,glowEl:s,arcEl:t,accent:n,deadFrames:0}),mr()}function dr(e){let r=(e||ve).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function je(e,r){let[a,s,t]=dr(e);return`rgba(${a},${s},${t},${G(r).toFixed(3)})`}function ur(e,r){if(!e||ht.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",a.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(Y),new Float32Array(Y),new Float32Array(Y)],deadFrames:0};r.overlayList.push(n),ht.set(e,n)}function gr(e,r,a,s){let t=Qe.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Qe.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ur(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function hr(e,r,a){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let o=t.width,l=t.height;n.clearRect(0,0,o,l);let u=a/1e3,d=r.level,h=r.peak,p=Math.min(1.4,r.spring),b=G(d*.62+p*.48+h*.18),k=ve;e.trails.pop();let m=new Float32Array(Y);for(let y=0;y<Y;y++){let v=r.wave[y]||0,B=Math.sin(u*2.2+y*.36)*.14+Math.sin(u*3.7+y*.91)*.05;m[y]=v*(.35+h*.9+p*.35)+B*(r.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let i=l*.58,S=l*(.04+Math.min(.14,b*.1+h*.055));for(let y=e.trails.length-1;y>=0;y--){let v=e.trails[y],B=(.1+b*.32)*(1-y*.3);n.beginPath();for(let I=0;I<Y;I++){let D=I/(Y-1)*o,c=i+v[I]*S;I===0?n.moveTo(D,c):n.lineTo(D,c)}n.strokeStyle=je(k,B),n.lineWidth=Math.max(.7,(.8+b*1.35)*(1-y*.2)*(o/480)),n.lineJoin="round",n.shadowColor=k,n.shadowBlur=4+h*8+p*5,n.stroke()}let w=we,M=Math.max(1,o*.0035),x=Math.max(1.2,(o-M*(w-1))/w-M),P=l*(.06+Math.min(.2,b*.15+p*.06));for(let y=0;y<w;y++){let v=r.spectrum[y]||0;!r.active&&v<.01&&(v=.05+.05*Math.max(0,Math.sin(u*2.4+y*.55)));let B=Math.pow(G(v),.85)*(.35+b*.75),I=Math.max(1,B*P),D=y*(x+M),c=n.createLinearGradient(0,l,0,l-I);c.addColorStop(0,je(ve,.08+b*.18)),c.addColorStop(.65,je(De,.2+b*.3)),c.addColorStop(1,`rgba(74,222,128,${(.16+b*.42).toFixed(3)})`),n.fillStyle=c,n.shadowColor=k,n.shadowBlur=2+h*5,n.fillRect(D,l-I,x,I)}n.restore()}function Je(e){Ce=0;let r=!1;for(let a=Pe.length-1;a>=0;a--){let s=Pe[a];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&Pe.splice(a,1);continue}s.deadFrames=0,r=!0;let t=s.el.closest(".pp-wgk");t&&gr(t,s.node,s.accent,e);let n=Oe(s.node),o=G(n.level*.52+n.peak*.42+n.kick*.55),l=ae(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),s.stage.style.setProperty("--wgk-spring",l.toFixed(3)),s.stage.classList.toggle("is-hot",o>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=ae(.28+n.level*.32+l*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${s.accent})`:"")}Pe.forEach(a=>{if(!a.el.isConnected)return;let s=a.el.closest(".pp-wgk");if(!s)return;let t=Qe.get(s);if(!t)return;let n=Oe(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(r=!0,hr(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let l=At.get(o);if(!l)continue;let u=Number(o.dataset.ppSet||"0");e-u>160&&l.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",G(n.level*.5+n.kick*.7).toFixed(3))}}),r?(ze=0,Ce=requestAnimationFrame(Je)):(ze+=1,ze<40&&(Ce=requestAnimationFrame(Je)))}function mr(){typeof requestAnimationFrame=="function"&&(Ce||(ze=0,Ce=requestAnimationFrame(Je)))}var br="#fb923c",Ct={identifier:"com.riffbox.wam.knock-clipper",name:"PocketProd Knock Clipper",vendor:"PocketProd.",description:"Oversampled soft-knee clipper with Threshold, Softness/Knee, Input Drive and Ceiling plus a live transfer curve visualizer.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","clipper","soft clipper","saturation","soft knee","ceiling","drive","initial clipper"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},fr=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=a,n=(d,h,p)=>d<h?h:d>p?p:d,o=d=>Math.pow(10,d/20),l=(d,h,p,b)=>{let k=d<0?-d:d;if(k<=h)return d;let m=Math.max(1e-4,p-h),i=(k-h)/m,S=3.2-b*2.4,w=h+m*(Math.tanh(i*S)/Math.tanh(S)),M=w>p?p:w;return d<0?-M:M};class u extends s{constructor(h){super(h),this._blocks=0}_generateWamParameterInfo(){return{threshold:new t("threshold",{type:"float",label:"Threshold",defaultValue:-6,minValue:-24,maxValue:0,units:"dB"}),knee:new t("knee",{type:"float",label:"Softness / Knee",defaultValue:.45,minValue:0,maxValue:1,units:""}),drive:new t("drive",{type:"float",label:"Input Drive",defaultValue:6,minValue:0,maxValue:24,exponent:.5,units:"dB"}),ceiling:new t("ceiling",{type:"float",label:"Ceiling",defaultValue:0,minValue:-12,maxValue:0,units:"dB"})}}_initialize(){super._initialize(),this._prevL=0,this._prevR=0,this._meter={level:0},this._blocks=0}_process(h,p,b,k){let m=b[0],i=k[0];if(!i||i.length===0)return;let S=this._parameterInterpolators,w=U=>S[U].values[h],M=n(w("threshold"),-24,0),x=n(w("knee"),0,1),P=n(w("drive"),0,24),y=n(w("ceiling"),-12,0),v=o(M),B=Math.max(v*1.02,o(y)),I=o(P),D=!!(m&&m.length>0),c=D?m.length:0,H=D?m[0]:null,A=D&&c>1?m[1]:H,T=i[0],z=i.length>1?i[1]:null,ne=this._prevL,ee=this._prevR,K=0;for(let U=h;U<p;U++){let ie=H?H[U]:0,se=A?A[U]:ie,oe=Number.isFinite(ie)?ie:0,E=Number.isFinite(se)?se:0,g=Math.max(Math.abs(oe),Math.abs(E));g>K&&(K=g);let f=oe*I,_=E*I,N=l(.5*(ne+f),v,B,x),C=l(f,v,B,x),$=l(.5*(ee+_),v,B,x),te=l(_,v,B,x);ne=f,ee=_;let de=.5*(N+C),re=.5*($+te);T[U]=Number.isFinite(de)?de:0,z&&(z[U]=Number.isFinite(re)?re:0)}if(this._prevL=ne,this._prevR=ee,this._meter.level=this._meter.level*.72+Math.min(1,K)*.28,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{level:this._meter.level}})}catch{}}}}if(!a.PocketProdKnockClipperProcessor){a.PocketProdKnockClipperProcessor=u;try{r.registerProcessor(e,u)}catch(d){console.warn(d)}}return u},He=class extends st{static async addModules(r,a){await super.addModules(r,a),await ce(r.audioWorklet,fr,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={level:0},this.port.addEventListener("message",a=>{let s=a.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},Ze=class extends at{constructor(r,a){super(r,a),Object.assign(this._descriptor,Ct)}async createAudioNode(){await He.addModules(this.audioContext,this.moduleId);let r=new He(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},s={};try{let[E,g]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=E||{},s=g||{}}catch(E){console.warn("Knock Clipper GUI could not read parameters",E)}let t=new Map;for(let E of Object.values(a)){if(!E||typeof E!="object")continue;let g=typeof E.id=="string"&&E.id?E.id:"";g&&t.set(g,{...E,id:g})}let n=E=>{let g=s[E]?.value;return Number.isFinite(g)?g:t.get(E)?.defaultValue??0},o=E=>Math.max(0,Math.min(1,Number.isFinite(E)?E:0)),l=(E,g,f)=>Math.max(g,Math.min(f,Number.isFinite(E)?E:g)),u=vt({title:"Knock Clipper",subtitle:"2\xD7 OVERSAMPLED",tagline:"Real-time waveform clipper and transfer curve with glowing red clip ceilings.",accent:br,variant:"black",screws:!0,presetId:Ct.identifier,presets:[{name:"Master Soft Clip",values:{threshold:-2.5,knee:.95,drive:1.5,ceiling:-.3}},{name:"Trunk Rattle 808",values:{threshold:-9,knee:.25,drive:12,ceiling:-.6}},{name:"808 Clip",values:{threshold:-8,knee:.35,drive:10,ceiling:-.5}},{name:"Drum Punch",values:{threshold:-6,knee:.5,drive:6,ceiling:-.2}},{name:"Hard Ceiling",values:{threshold:-12,knee:.05,drive:14,ceiling:-1}},{name:"Master Safety",values:{threshold:-1.5,knee:.9,drive:0,ceiling:-.1}},{name:"Soft Glue",values:{threshold:-3,knee:.85,drive:2,ceiling:-.3}},{name:"Vocal Clip",values:{threshold:-12,knee:.8,drive:7,ceiling:-1.5}}]}),d=u.root,h=u.body;d.classList.add("pp-kc"),d.style.background="radial-gradient(120% 90% at 22% 0%, rgba(234,88,12,0.22), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(239,68,68,0.16), transparent 58%), linear-gradient(160deg, #1b120c 0%, #080605 52%, #150d08 100%)",d.style.borderColor="rgba(251,146,60,0.26)",he("pp-kc-style",`.pp-kc-readout{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,146,60,0.24);background:rgba(0,0,0,0.32);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-kc-main{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#ffedd5;}
.pp-kc-tag{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#fb923c;}
.pp-kc-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.24);background:#0b0604;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(0,0,0,0.42);}
.pp-kc-mascot{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.32);background:#120a05;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 22px rgba(0,0,0,0.46);}
.pp-kc-meter{display:flex;flex-direction:column;gap:4px;min-width:0;width:100%;}
.pp-kc-meter .pp-wgk-ledmeter{width:100%;align-items:stretch;}
.pp-kc-meter .pp-wgk-ledmeter-track{width:100%;}
.pp-kc-meter .pp-wgk-ledmeter-label{text-align:left;}
@media (max-width:350px){.pp-kc .pp-wgk-title-wrap{flex-basis:100%;}.pp-kc .pp-wgk-subtitle{text-align:left;}}`);let p=document.createElement("div");p.className="pp-kc-readout";let b=document.createElement("span");b.className="pp-kc-main";let k=document.createElement("span");k.className="pp-kc-tag",p.append(b,k),h.appendChild(p);let m=document.createElement("canvas");m.width=480,m.height=246,m.className="pp-kc-mascot",m.setAttribute("aria-label","Knock Clipper boxing glove anvil character squashing on transient peaks"),h.appendChild(m);let i=m.getContext("2d"),S=document.createElement("canvas");S.width=480,S.height=222,S.className="pp-kc-canvas",S.setAttribute("aria-label","Knock Clipper real-time waveform and transfer curve with red clip ceilings"),h.appendChild(S);let w=Et("pp-kc-meter"),M=St({segments:24,orientation:"horizontal",height:12,accent:"#fb923c",warn:"#f97316",hot:"#ef4444",label:"Input Level"});w.appendChild(M.el),h.appendChild(w),h.appendChild(_t("Clipper")),t.get("threshold")&&(t.get("threshold").format=E=>`${E.toFixed(1)} dB`),t.get("knee")&&(t.get("knee").format=E=>`${Math.round(E*100)}%`),t.get("drive")&&(t.get("drive").format=E=>`+${E.toFixed(1)} dB`),t.get("ceiling")&&(t.get("ceiling").format=E=>`${E.toFixed(1)} dB`);let x=yt(2,{gap:"6px 10px"}),P=new Map,y=[],v=(E,g)=>{let f=t.get(E);if(!f)return;let _=Mt(r,f,n(E),{accent:g,size:64,cap:"obsidian"});P.set(E,_),y.push({id:E,knob:_}),x.appendChild(_.el)};v("threshold","#fb923c"),v("knee","#fdba74"),v("drive","#f97316"),v("ceiling","#ef4444"),h.appendChild(x);let B=(E,g)=>{let f=P.get(E);return f&&Number.isFinite(f.getValue())?f.getValue():n(E)||g},I=()=>{let E=l(B("threshold",-6),-24,0),g=Math.max(0,Math.min(24,B("drive",6))),f=o(B("knee",.45)),_=l(B("ceiling",0),-12,0);b.textContent=`SOFT-KNEE CLIPPER \xB7 THR ${E.toFixed(1)} dB \xB7 CEIL ${_.toFixed(1)} dB`,k.textContent=`KNEE ${Math.round(f*100)}% \xB7 DRIVE +${g.toFixed(1)} dB`};I();let D=E=>{let g=E&&E.detail&&E.detail.data;if(!g||!g.id)return;let f=t.get(g.id);if(!f)return;let _=Number(g.value);if(Number.isFinite(_)){g.normalized&&(_=f.minValue+_*(f.maxValue-f.minValue));for(let N of y)N.id===g.id&&N.knob.setFromCode(_);I()}};r.addEventListener("wam-automation",D);let c=S.getContext("2d"),H=0,A=!0,T=0,z=.25,ne=.25,ee=0,K=(E,g,f)=>E.map((_,N)=>Math.round(_+(g[N]-_)*o(f))),U=E=>`rgb(${E[0]},${E[1]},${E[2]})`,ie=(E,g,f,_,N)=>{if(i.beginPath(),i.roundRect){i.roundRect(E,g,f,_,N);return}i.moveTo(E+N,g),i.arcTo(E+f,g,E+f,g+_,N),i.arcTo(E+f,g+_,E,g+_,N),i.arcTo(E,g+_,E,g,N),i.arcTo(E,g,E+f,g,N),i.closePath()},se=(E,g,f)=>{if(!i)return;let _=m.width,N=m.height,C=_*.5;i.clearRect(0,0,_,N);let $=i.createRadialGradient(C,N*.45,12,C,N*.45,_*.62);if($.addColorStop(0,`rgba(140,56,12,${.45+g*.3})`),$.addColorStop(.52,"#120a05"),$.addColorStop(1,"#070402"),i.fillStyle=$,i.fillRect(0,0,_,N),g>.04){i.save(),i.globalCompositeOperation="lighter";for(let V=0;V<16;V++){let W=V/16*Math.PI*2+.15,L=118+g*20,O=L+24+g*54;i.strokeStyle=V%2?`rgba(255,214,120,${.3+g*.45})`:`rgba(255,90,60,${.25+g*.4})`,i.lineWidth=2+g*2,i.lineCap="round",i.beginPath(),i.moveTo(C+Math.cos(W)*L,128+Math.sin(W)*L*.72),i.lineTo(C+Math.cos(W)*O,128+Math.sin(W)*O*.72),i.stroke()}i.restore()}if(g>.06)for(let V=0;V<2;V++){let W=64+(1-g)*54+V*22;i.strokeStyle=`rgba(255,140,80,${g*(.55-V*.2)})`,i.lineWidth=2-V*.6,i.beginPath(),i.ellipse(C,150,W*1.25,W*.82,0,0,Math.PI*2),i.stroke()}let te=Math.sin(T*86)*g*5.5,de=Math.cos(T*73)*g*2.2,re=1+g*.2+Math.abs(Math.sin(T*40))*g*.03,j=1-g*.27,Fe=K([88,96,108],[255,42,42],o(g*1.15+E.kick*.25)),_e=K([36,40,48],[150,14,20],o(g*1.1)),Ve=K([190,200,212],[255,180,160],o(g));i.save(),i.translate(C+te,176+de),i.scale(re,j),i.translate(-C,-176);let le=i.createLinearGradient(C-90,60,C+90,220);le.addColorStop(0,U(Ve)),le.addColorStop(.28,U(Fe)),le.addColorStop(.72,U(_e)),le.addColorStop(1,U(Fe)),i.fillStyle=le,i.strokeStyle="rgba(0,0,0,0.55)",i.lineWidth=2.5,ie(C-82,198,164,28,8),i.fill(),i.stroke(),i.beginPath(),i.moveTo(C-54,142),i.lineTo(C+54,142),i.lineTo(C+38,198),i.lineTo(C-38,198),i.closePath(),i.fill(),i.stroke(),i.beginPath(),i.moveTo(C-92,86),i.quadraticCurveTo(C-138,86,C-142,108),i.quadraticCurveTo(C-118,104,C-94,114),i.lineTo(C+88,114),i.quadraticCurveTo(C+126,116,C+118,132),i.lineTo(C+62,142),i.lineTo(C-86,142),i.closePath(),i.fill(),i.stroke(),i.strokeStyle=`rgba(255,255,255,${.28+g*.35})`,i.lineWidth=2.4,i.beginPath(),i.moveTo(C-88,90),i.lineTo(C+78,90),i.stroke();for(let V of[C-66,C+66])i.fillStyle="rgba(20,20,24,0.65)",i.beginPath(),i.arc(V,128,3.4,0,Math.PI*2),i.fill();let Ee=o(.35+g*.9+E.level*.4);for(let[V,W]of[[C-28,-1],[C+28,1]])i.save(),i.shadowColor=g>.25?"#ff3b3b":"#fbbf24",i.shadowBlur=4+Ee*16,i.fillStyle=g>.35?"#fff1f1":"#ffedd5",i.beginPath(),i.ellipse(V,108,12+g*2,8-g*1.5,W*.18,0,Math.PI*2),i.fill(),i.restore(),i.fillStyle="#1c0d06",i.beginPath(),i.arc(V+W*2,108+.5,3.4,0,Math.PI*2),i.fill(),i.strokeStyle="#24140a",i.lineWidth=4.2,i.lineCap="round",i.beginPath(),i.moveTo(V-W*16,96),i.lineTo(V+W*12,99),i.stroke();let Q=4+E.level*8+g*8;i.fillStyle="#1a0b06",ie(C-26,148,52,10+Q,5),i.fill(),i.fillStyle="#fff7ed";for(let V=0;V<5;V++)i.fillRect(C-23+V*10,150,8,Math.min(6,Q*.55));let me=g*18+E.spring*5;for(let[V,W]of[[C-118,-1],[C+118,1]]){let L=96-me+Math.sin(T*24+W)*g*2;i.strokeStyle=U(_e),i.lineWidth=13,i.lineCap="round",i.beginPath(),i.moveTo(C+W*64,122),i.quadraticCurveTo(C+W*88,132-me*.4,V,L+18),i.stroke(),i.strokeStyle="rgba(255,255,255,0.16)",i.lineWidth=3,i.stroke(),i.fillStyle="#f8fafc",ie(V-22,L+16,44,16,6),i.fill(),i.fillStyle="#dc2626",i.fillRect(V-22,L+24,44,4);let O=i.createRadialGradient(V-12,L-12,3,V,L,40);O.addColorStop(0,"#ff9b9b"),O.addColorStop(.35,g>.35?"#ff2d2d":"#e11d2e"),O.addColorStop(1,"#6e0a16"),i.fillStyle=O,i.strokeStyle="rgba(60,4,10,0.65)",i.lineWidth=2,i.beginPath(),i.ellipse(V,L,34+g*5,29+g*4,W*.24,0,Math.PI*2),i.fill(),i.stroke(),i.beginPath(),i.ellipse(V-W*22,L+9,14,11,W*.5,0,Math.PI*2),i.fill(),i.stroke(),i.fillStyle="rgba(255,255,255,0.42)",i.beginPath(),i.ellipse(V-10,L-11,11,6,-.5,0,Math.PI*2),i.fill(),i.strokeStyle="rgba(80,8,14,0.45)",i.lineWidth=1.6,i.beginPath(),i.arc(V,L+2,24,.35,1.15),i.stroke()}if(i.restore(),g>.12){i.save(),i.globalCompositeOperation="lighter";for(let V=0;V<5;V++){let W=V/5*Math.PI*2+T*.8,L=C+Math.cos(W)*(150+g*18),O=96+Math.sin(W)*(86+g*10),pe=4+g*7;i.strokeStyle=`rgba(255,247,200,${.45+g*.4})`,i.lineWidth=2,i.beginPath(),i.moveTo(L-pe,O),i.lineTo(L+pe,O),i.moveTo(L,O-pe),i.lineTo(L,O+pe),i.stroke()}i.restore()}i.font='700 9px "JetBrains Mono", ui-monospace, monospace',i.textBaseline="top",i.textAlign="left",i.fillStyle="#fdba74",i.fillText("KNOCK CLIPPER \xB7 ANVIL CHAMP",12,9),i.textAlign="right",i.fillStyle=g>.3?"#ff6b6b":"rgba(253,186,116,0.8)",i.fillText(g>.3?"HEAVY HIT!":"GUARD UP",_-12,9)},oe=()=>{if(!A)return;T+=.016;let E=typeof r.getMeterState=="function"?r.getMeterState():{level:0},g=Oe(r),f=o(E.level);z+=(f-z)*.18,M.set(Math.max(z,.03),z);let _=Math.max(0,z-ne);ne=z;let N=o(g.kick*.85+g.transient*.7+g.spring*.38+_*4.2);N>.12&&(ee=Math.max(ee,N)),ee*=.9,se(g,o(ee),_);let C=l(B("threshold",-6),-24,0),$=o(B("knee",.45)),te=Math.max(0,Math.min(24,B("drive",6))),de=l(B("ceiling",0),-12,0),re=Math.pow(10,C/20),j=Math.max(re*1.02,Math.pow(10,de/20)),Fe=Math.pow(10,te/20),_e=Math.max(1e-4,j-re),Ve=3.2-$*2.4,le=F=>{let R=F*Fe,Z=Math.abs(R);if(Z<=re)return R;let rt=Math.min(j,re+_e*(Math.tanh((Z-re)/_e*Ve)/Math.tanh(Ve)));return R<0?-rt:rt},Ee=S.width,Q=S.height;if(!c){H=requestAnimationFrame(oe);return}c.clearRect(0,0,Ee,Q);let me=c.createLinearGradient(0,0,0,Q);me.addColorStop(0,"#1a0f08"),me.addColorStop(.55,"#0b0604"),me.addColorStop(1,"#140b07"),c.fillStyle=me,c.fillRect(0,0,Ee,Q);let V=28,W=24,L=22,O=282,pe=Q-V-W,Ge=V+pe/2,q=326,J=Ee-q-16,ke=Q-V-W,Ue=V+ke/2,X=1.24,ue=F=>Ge-F/X*(pe/2-6),Me=F=>q+(F/X+1)*.5*J,be=F=>Ue-F/X*(ke/2-6);c.fillStyle="rgba(255,255,255,0.022)",c.fillRect(L,V,O,pe),c.strokeStyle="rgba(251,146,60,0.12)",c.lineWidth=1;for(let F=0;F<=4;F++){let R=L+O*F/4;c.beginPath(),c.moveTo(R,V),c.lineTo(R,V+pe),c.stroke()}c.strokeStyle="rgba(255,255,255,0.2)",c.beginPath(),c.moveTo(L,Ge),c.lineTo(L+O,Ge),c.stroke(),c.fillStyle="rgba(255,255,255,0.022)",c.fillRect(q,V,J,ke),c.strokeStyle="rgba(251,146,60,0.1)";for(let F=0;F<=2;F++){let R=q+J*F/2;c.beginPath(),c.moveTo(R,V),c.lineTo(R,V+ke),c.stroke()}for(let F=0;F<=4;F++){let R=V+ke*F/4;c.beginPath(),c.moveTo(q,R),c.lineTo(q+J,R),c.stroke()}c.strokeStyle="rgba(255,255,255,0.18)",c.beginPath(),c.moveTo(q,Ue),c.lineTo(q+J,Ue),c.moveTo(q+J/2,V),c.lineTo(q+J/2,V+ke),c.stroke(),c.save(),c.strokeStyle="rgba(239,68,68,0.95)",c.lineWidth=2,c.shadowColor="rgba(239,68,68,0.95)",c.shadowBlur=12;for(let F of[1,-1])c.beginPath(),c.moveTo(L,ue(F*j)),c.lineTo(L+O,ue(F*j)),c.stroke(),c.beginPath(),c.moveTo(q,be(F*j)),c.lineTo(q+J,be(F*j)),c.stroke();c.restore(),c.font='700 7px "JetBrains Mono", ui-monospace, monospace',c.fillStyle="#fca5a5",c.textAlign="right",c.textBaseline="bottom",c.fillText(`CEIL ${de.toFixed(1)} dB`,L+O-4,ue(j)-2),c.textBaseline="top",c.fillText(`-${de.toFixed(1)} dB`,L+O-4,ue(-j)+2);let Ft=Math.max(.16,Math.min(1.25,.18+Math.max(z,.14)*1.05)),Se=112,fe=[],et=[],Be=[];for(let F=0;F<=Se;F++){let R=F/Se,Z=(Math.sin(R*22+T*3.1)*.52+Math.sin(R*37-T*4.2)*.24+Math.sin(R*59+T*5.6)*.13+Math.sin(R*13+T*1.7)*.11)*Ft;fe.push(L+R*O),et.push(Z),Be.push(le(Z))}c.beginPath();for(let F=0;F<=Se;F++){let R=ue(et[F]);F===0?c.moveTo(fe[F],R):c.lineTo(fe[F],R)}c.strokeStyle="rgba(251,146,60,0.34)",c.lineWidth=1.2,c.stroke(),c.beginPath();for(let F=0;F<=Se;F++){let R=ue(Be[F]);F===0?c.moveTo(fe[F],R):c.lineTo(fe[F],R)}c.strokeStyle="#fdba74",c.lineWidth=2.1,c.lineJoin="round",c.stroke(),c.save(),c.strokeStyle="#ff4d4d",c.lineWidth=2.6,c.lineCap="round",c.shadowColor="rgba(239,68,68,0.9)",c.shadowBlur=9;for(let F=1;F<=Se;F++){let R=Be[F-1],Z=Be[F];(Math.abs(R)>=j*.975||Math.abs(Z)>=j*.975)&&(c.beginPath(),c.moveTo(fe[F-1],ue(R)),c.lineTo(fe[F],ue(Z)),c.stroke())}c.restore(),c.strokeStyle="rgba(255,255,255,0.14)",c.setLineDash([4,4]),c.lineWidth=1,c.beginPath(),c.moveTo(Me(-X),be(-X)),c.lineTo(Me(X),be(X)),c.stroke(),c.setLineDash([]),c.beginPath();for(let F=0;F<=100;F++){let R=F/100*2*X-X,Z=le(R);F===0?c.moveTo(Me(R),be(Z)):c.lineTo(Me(R),be(Z))}c.save(),c.shadowColor="rgba(251,146,60,0.75)",c.shadowBlur=7;let Ne=c.createLinearGradient(q,0,q+J,0);Ne.addColorStop(0,"#f97316"),Ne.addColorStop(.55,"#fbbf24"),Ne.addColorStop(1,"#fde68a"),c.strokeStyle=Ne,c.lineWidth=2.1,c.lineJoin="round",c.stroke(),c.restore();let tt=Math.max(-X,Math.min(X,z*1.25*(Math.sin(T*2.2)>-.2?1:-.8))),Vt=le(tt);c.beginPath(),c.arc(Me(tt),be(Vt),3.6,0,Math.PI*2),c.fillStyle="#fff7ed",c.fill(),c.strokeStyle="#ef4444",c.lineWidth=1.6,c.stroke(),c.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',c.textAlign="left",c.textBaseline="top",c.fillStyle="#fdba74",c.fillText("REAL-TIME WAVEFORM \xB7 CLIP",L,8),c.textAlign="right",c.fillStyle="#fca5a5",c.fillText("TRANSFER",q+J,8),c.textAlign="left",c.textBaseline="bottom",c.fillStyle="rgba(253,186,116,0.76)",c.fillText(`DRIVE +${te.toFixed(1)} dB`,L,Q-6),c.textAlign="right",c.fillStyle="rgba(255,237,213,0.72)",c.fillText(`THR ${C.toFixed(1)} dB \xB7 KNEE ${Math.round($*100)}%`,L+O,Q-6),c.textAlign="center",c.fillStyle="rgba(252,165,165,0.7)",c.fillText("IN \u2192 OUT",q+J/2,Q-6),H=requestAnimationFrame(oe)};return H=requestAnimationFrame(oe),d.disconnectGui=()=>{A=!1,cancelAnimationFrame(H),r.removeEventListener("wam-automation",D)},d}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{Ze as default};
