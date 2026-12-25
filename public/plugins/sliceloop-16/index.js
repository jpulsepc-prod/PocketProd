var Ft=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},nt=Ft,Vt=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,o),t.length),c=Math.min(this._storageCapacity()-o,l),p=l-c;return this._copy(t,0,this.storage,o,c),this._copy(t,c,this.storage,0,p),Atomics.store(this.write_ptr,0,(o+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let l=!Number.isInteger(t),c=Math.min(this._availableRead(n,o),l?t.length:t);if(l){let p=Math.min(this._storageCapacity()-n,c),d=c-p;this._copy(this.storage,n,t,0,p),this._copy(this.storage,0,t,p,d)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,l,c){for(let p=0;p<c;p++)o[l+p]=t[n+p]}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=a)}return a},st=Vt,It=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,l=void 0){if(l===void 0?l=a.DefaultArrayCapacity:l=Math.max(l,a.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*l;return t.getStorageForCapacity(c,o)}constructor(t,n,o,l,c=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=a.DefaultArrayCapacity:c=Math.max(c,a.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=a)}return a},Bt=It;var Lt=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=a.DefaultExtraBytesPerEvent:o=Math.max(o,a.DefaultExtraBytesPerEvent);let l=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,o,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((p,d)=>{let i=0;switch(p){case"wam-automation":i=a.WamAutomationEventBytes;break;case"wam-transport":i=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":i=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":i=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[p]=i,this._encodeEventType[p]=d,this._decodeEventType[d]=p}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,l===void 0?l=a.DefaultExtraBytesPerEvent:l=Math.max(l,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(o)?o:-1),l+=8,l}_encode(t){let n=0,{type:o,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:p}=t,d=this._encodeParameterId[p.id],{value:i,normalized:u}=p;this._eventBytesView.setUint16(n,d),n+=2,this._eventBytesView.setFloat64(n,i),n+=8,this._eventBytesView.setUint8(n,u?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:p}=t,{currentBar:d,currentBarStarted:i,tempo:u,timeSigNumerator:g,timeSigDenominator:h,playing:b}=p;this._eventBytesView.setUint32(n,d),n+=4,this._eventBytesView.setFloat64(n,i),n+=8,this._eventBytesView.setFloat64(n,u),n+=8,this._eventBytesView.setUint8(n,g),n+=1,this._eventBytesView.setUint8(n,h),n+=1,this._eventBytesView.setUint8(n,b?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[o];n=this._writeHeader(c,o,l);let{data:p}=t,{bytes:d}=p,i=0;for(;i<3;)this._eventBytesView.setUint8(n,d[i]),n+=1,i++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:g}=t;c=new TextEncoder().encode(g.instanceId)}else{let{data:g}=t;c=g.bytes}let p=c.length,d=this._eventSizeBytes[o];n=this._writeHeader(d+p,o,l),this._eventBytesView.setUint32(n,p),n+=4;let i=n+p;i>this._eventBytesAvailable&&console.error(`Event requires ${i} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,p).set(c),n+=p}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let p=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let d=this._decodeParameterId[l];return{type:n,time:o,data:{id:d,value:c,normalized:p}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let p=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getUint8(t);t+=1;let i=this._eventBytesView.getUint8(t);t+=1;let u=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:l,currentBarStarted:c,tempo:p,timeSigNumerator:d,timeSigDenominator:i,playing:u}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],c=0;for(;c<3;)l[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:o,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(l);if(c.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let d={instanceId:new TextDecoder().decode(c)};return{type:n,time:o,data:d}}else return{type:n,time:o,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,l=0,c=0;for(;c<n;){let p=t[c],d=this._encode(p),i=d.byteLength,u=0;if(o>=i)i===0?l++:u=this._rb.push(d);else break;o-=u,c++}return c-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let l=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,l-4);o=this._rb.pop(c),n-=o;let p=this._decode();p&&t.push(p)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=a)}return a},it=Lt,Nt=(e,r,...a)=>{let s=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},we=Nt,Rt=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=a)}return a},Tt=Rt,Dt=e=>{let r=globalThis,a=(c,p)=>p===0?c:c**1.5**-p,s=(c,p)=>p===0?c:c**1.5**p,t=(c,p,d,i=0)=>a(p===0&&d===1?c:(c-p)/(d-p)||0,i),n=(c,p,d,i=0)=>p===0&&d===1?s(c,i):s(c,i)*(d-p)+p,o=(c,p,d)=>c>=p&&c<=d;class l{constructor(p,d={}){let{type:i,label:u,defaultValue:g,minValue:h,maxValue:b,discreteStep:M,exponent:f,choices:_,units:S}=d;i===void 0&&(i="float"),u===void 0&&(u=""),g===void 0&&(g=0),_===void 0&&(_=[]),i==="boolean"||i==="choice"?(M=1,h=0,_.length?b=_.length-1:b=1):(h===void 0&&(h=0),b===void 0&&(b=1),M===void 0&&(M=0),f===void 0&&(f=0),S===void 0&&(S=""));let x=`Param config error | ${p}: `;if(h>=b)throw Error(x.concat("minValue must be less than maxValue"));if(!o(g,h,b))throw Error(x.concat("defaultValue out of range"));if(M%1||M<0)throw Error(x.concat("discreteStep must be a non-negative integer"));if(M>0&&(h%1||b%1||g%1))throw Error(x.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(i==="choice"&&!_.length)throw Error(x.concat("choice type parameter requires list of strings in choices"));this.id=p,this.label=u,this.type=i,this.defaultValue=g,this.minValue=h,this.maxValue=b,this.discreteStep=M,this.exponent=f,this.choices=_,this.units=S}normalize(p){return t(p,this.minValue,this.maxValue,this.exponent)}denormalize(p){return n(p,this.minValue,this.maxValue,this.exponent)}valueString(p){return this.choices?this.choices[p]:this.units!==""?`${p} ${this.units}`:`${p}`}}if(r.AudioWorkletProcessor){let c=r.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=l)}return l},Wt=Dt,zt=e=>{let r=globalThis,a=128,s="0_0";class t{static _tables;static _tableReferences;constructor(o,l,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(a),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:p}=o;this._discrete=!!p,this._N=this._discrete?0:l,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===s)return;let{id:l}=this.info,c=t._tableReferences[o];if(c){let p=c.indexOf(l);p!==-1&&c.splice(p,1),c.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,o].join("_"),c=this._tableKey,{id:p}=this.info;if(l!==c){if(t._tables[l]){let d=t._tableReferences[l];d?d.push(p):t._tableReferences[l]=[p]}else{let d=Math.abs(o);d=Math.pow(3-d,d*(d+2));let i=d===1,u=this._N,g=new Float32Array(u+1);if(i)for(let h=0;h<=u;++h)g[h]=h/u;else for(let h=0;h<=u;++h)g[h]=(h/u)**d;t._tables[l]=g,t._tableReferences[l]=[p]}this._removeTableReference(c),this._skew=o,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(o,l=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,l){if(this.done)return;let c=l-o,p=0,d=this._N-this._n;if(this._discrete||!d)p=c;else{if(d<c&&(p=Math.min(c-d,a),l-=p),l>o)if(this._inverted)for(let i=o;i<l;++i){let u=1-this._table[this._N-++this._n];this.values[i]=this._startValue+u*this._deltaValue}else for(let i=o;i<l;++i){let u=this._table[++this._n];this.values[i]=this._startValue+u*this._deltaValue}p>0&&(o=l,l+=p)}p>0&&(this.values.fill(this._endValue,o,l),this._filled+=p),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Ot=zt,$t=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:s}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:l,WamParameterInterpolator:c}=t;class p extends a{constructor(i){super();let{groupId:u,moduleId:g,instanceId:h,useSab:b}=i.processorOptions;if(!g)throw Error("must provide moduleId argument in processorOptions!");if(!h)throw Error("must provide instanceId argument in processorOptions!");this.groupId=u,this.moduleId=g,this.instanceId=h,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!b&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...i){let u=0;for(;u<i.length;)this._eventQueue.push({id:0,event:i[u]}),u++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...i){s.emitEvents(this,...i)}clearEvents(){this._eventQueue=[]}process(i,u,g){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let h=this._getProcessingSlices(),b=0;for(;b<h.length;){let{range:M,events:f}=h[b],[_,S]=M,x=0;for(;x<f.length;)this._processEvent(f[x]),x++;this._interpolateParameterValues(_,S),this._process(_,S,i,u,g),b++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(i=>{let u=this._parameterInfo[i];this._parameterState[i]=new l(this._parameterInfo[i]),this._parameterInterpolators[i]=new c(u,256)})}_configureSab(){let u=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(u),this._eventReader.setParameterIds(u)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:u}})}async _onMessage(i){if(i.data.request){let{id:u,request:g,content:h}=i.data,b={id:u,response:g},M=g.split("/"),f=M[0],_=M[1];if(b.content="error",f==="get")if(_==="parameterInfo"){let{parameterIds:S}=h;S.length||(S=Object.keys(this._parameterInfo));let x={},v=0;for(;v<S.length;){let E=S[v];x[E]=this._parameterInfo[E],v++}b.content=x}else if(_==="parameterValues"){let{normalized:S,parameterIds:x}=h;b.content=this._getParameterValues(S,x)}else _==="state"?b.content=this._getState():_==="compensationDelay"&&(b.content=this.getCompensationDelay());else if(f==="set"){if(_==="parameterValues"){let{parameterValues:S}=h;this._setParameterValues(S,!0),delete b.content}else if(_==="state"){let{state:S}=h;this._setState(S),delete b.content}}else if(f==="add"){if(_==="event"){let{event:S}=h;this._eventQueue.push({id:u,event:S}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(f==="remove"){if(_==="events"){let S=this._eventQueue.map(x=>x.id);this.clearEvents(),b.content=S}}else if(f==="connect"){if(_==="events"){let{wamInstanceId:S,output:x}=h;this._connectEvents(S,x),delete b.content}}else if(f==="disconnect"){if(_==="events"){let{wamInstanceId:S,output:x}=h;this._disconnectEvents(S,x),delete b.content}}else if(f==="initialize"){if(_==="processor")this._initialize(),this._initialized=!0,delete b.content;else if(_==="eventSab"){let{mainToAudioEventSab:S,audioToMainEventSab:x}=h;this._audioToMainEventSab=x,this._mainToAudioEventSab=S;let v=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,v),this._eventReader=new o(n,this._mainToAudioEventSab,v),this._eventSabReady=!0,delete b.content}}this.port.postMessage(b)}else i.data.destroy&&this.destroy()}_onTransport(i){console.error("_onTransport not implemented!")}_onMidi(i){console.error("_onMidi not implemented!")}_onSysex(i){console.error("_onMidi not implemented!")}_onMpe(i){console.error("_onMpe not implemented!")}_onOsc(i){console.error("_onOsc not implemented!")}_setState(i){i.parameterValues&&this._setParameterValues(i.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(i,u){let g={};(!u||!u.length)&&(u=Object.keys(this._parameterState));let h=0;for(;h<u.length;){let b=u[h],M=this._parameterState[b];g[b]={id:b,value:i?M.normalizedValue:M.value,normalized:i},h++}return g}_setParameterValues(i,u){let g=Object.keys(i),h=0;for(;h<g.length;)this._setParameterValue(i[g[h]],u),h++}_setParameterValue(i,u){let{id:g,value:h,normalized:b}=i,M=this._parameterState[g];if(!M)return;b?M.normalizedValue=h:M.value=h;let f=this._parameterInterpolators[g];u?f.setEndValue(M.value):f.setStartValue(M.value)}_interpolateParameterValues(i,u){let g=Object.keys(this._parameterInterpolators),h=0;for(;h<g.length;)this._parameterInterpolators[g[h]].process(i,u),h++}_connectEvents(i,u){s.connectEvents(this.groupId,this.instanceId,i,u)}_disconnectEvents(i,u){if(typeof i>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,i,u)}_getProcessingSlices(){let i="add/event",{currentTime:u,sampleRate:g}=r,h={};this._eventQueueRequiresSort&&(this._eventQueue.sort((S,x)=>S.event.time-x.event.time),this._eventQueueRequiresSort=!1);let b=0;for(;b<this._eventQueue.length;){let{id:S,event:x}=this._eventQueue[b],v=x.time-u,E=v>0?Math.round(v*g):0;if(E<this._samplesPerQuantum)h[E]?h[E].push(x):h[E]=[x],S?this.port.postMessage({id:S,response:i}):this._eventSabReady?this._eventWriter.write(x):this.port.postMessage({event:x}),this._eventQueue.shift(),b=-1;else break;b++}let M=[],f=Object.keys(h);f[0]!=="0"&&(f.unshift("0"),h[0]=[]);let _=f.length-1;for(b=0;b<f.length;){let S=f[b],x=parseInt(S),v=b<_?parseInt(f[b+1]):this._samplesPerQuantum;M.push({range:[x,v],events:h[S]}),b++}return M}_processEvent(i){switch(i.type){case"wam-automation":this._setParameterValue(i.data,!0);break;case"wam-transport":this._onTransport(i.data);break;case"wam-midi":this._onMidi(i.data);break;case"wam-sysex":this._onSysex(i.data);break;case"wam-mpe":this._onMpe(i.data);break;case"wam-osc":this._onOsc(i.data);break;default:break}}_process(i,u,g,h,b){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=p)),p},Ut=$t,Te=st(),De=it(),ot=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await we(a,st,r),await we(a,it,r),await we(a,Bt,r),await we(a,Tt,r),await we(a,Wt,r),await we(a,Ot,r),await we(a,Ut,r)}constructor(e,r){let{audioContext:a,groupId:s,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:s,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let s=e[r],t="add/event",n=this._generateMessageId(),o=!1;new Promise((l,c)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{o||c()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(l=>{o=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(l=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:s,eventSab:t}=r;if(a){let{id:n,content:o}=r,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=De.getStorageForEventCapacity(Te,n),this._audioToMainEventSab=De.getStorageForEventCapacity(Te,n),this._eventWriter=new De(Te,this._mainToAudioEventSab,o),this._eventReader=new De(Te,this._audioToMainEventSab,o);let l="initialize/eventSab",c=this._generateMessageId();new Promise((p,d)=>{this._pendingResponses[c]=p,this.port.postMessage({id:c,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(p=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(i=>{this._onEvent(i)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var J=e=>Math.max(0,Math.min(1,e)),ie=(e,r,a)=>e<r?r:e>a?a:e;function Me(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function ke(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>a===0?l:Math.pow(l,Math.pow(1.5,-a));if(s===0&&t===1)return J(n(r));let o=(r-s)/(t-s||1);return J(n(Number.isFinite(o)?o:0))}function We(e,r){let a=J(r),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=d=>s===0?d:Math.pow(d,Math.pow(1.5,s)),l=t===0&&n===1?o(a):o(a)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,p=l;return c>0&&(p=t+Math.round((l-t)/c)*c),ie(p,t,n)}function lt(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-c)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let l=r.toFixed(o);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function ft(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function He(e){let r=document.createElement("span");return r.textContent=e,r}var Ne=`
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
`,pt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Fe="#FF8800",wt="#FFB259",$e="#4ADE80";function Ce(e,r,a,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function xt(e,r,a,s,t){let n=Ce(e,r,a,s),o=Ce(e,r,a,t),l=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${l} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function Ht(e,r,a,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=pt[e]||pt.obsidian,l=-135+J(t)*270,c=Ce(50,50,39.6,l),p=Ce(50,50,45.2,l),d=[];for(let i=0;i<=12;i++){let u=-135+270*i/12,g=i%2===0,h=Ce(50,50,g?45.5:46.2,u),b=Ce(50,50,g?49:48.2,u);d.push(`<line x1="${h.x.toFixed(2)}" y1="${h.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="rgba(210,218,224,${g?.7:.36})" stroke-width="${g?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${Fe}"/>
        <stop offset="62%" stop-color="${wt}"/>
        <stop offset="100%" stop-color="${$e}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${d.join("")}</g>
    <path d="${xt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}" stroke="${$e}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${$e}"/>
    </g>
  `,n}var Gt="riffbox-studio",qt=3,Ge="kv",ze=null;function kt(){return ze||(ze=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=s=>{r||(r=!0,e(s))};try{let s=indexedDB.open(Gt,qt);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>a(s.result),s.onerror=()=>a(null),s.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),ze)}function Ze(e){return`pluginUserPresets:${e}`}function vt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,s]of Object.entries(e)){let t=Number(s);a&&Number.isFinite(t)&&(r[a]=t)}return r}function yt(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${s}`,c=l,p=1;for(;a.has(c);)p+=1,c=`${l}-${p}`;a.add(c);let d=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:c,name:o,createdAt:d,values:vt(n.values)})}return r}function _t(e){return`riffbox:${Ze(e)}`}function Ke(e){try{let r=window.localStorage.getItem(_t(e));return r?yt(JSON.parse(r)):[]}catch{return[]}}function Oe(e,r){try{return window.localStorage.setItem(_t(e),JSON.stringify(r)),!0}catch{return!1}}async function jt(e){let r=await kt();return r?new Promise(a=>{try{let s=r.transaction(Ge,"readonly").objectStore(Ge).get(Ze(e));s.onsuccess=()=>a(yt(s.result)),s.onerror=()=>a(Ke(e))}catch{a(Ke(e))}}):Ke(e)}async function Kt(e,r){let a=await kt();return a?new Promise(s=>{try{let t=a.transaction(Ge,"readwrite");t.objectStore(Ge).put(JSON.parse(JSON.stringify(r)),Ze(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(Oe(e,r)),t.onabort=()=>s(Oe(e,r))}catch{s(Oe(e,r))}}):Oe(e,r)}var ct=new WeakMap,Be=null,dt=0;function Yt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=Be;return r&&!r.node?(r.node=e,ct.set(e,r),Be=null,r):ct.get(e)??null}function Et(e,r){if(!e)return;let a=Yt(e);a&&a.addControl(r)}function Qt(e){let r=[],a=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:vt(s.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function Jt(e,r,a){let s=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=Qt(a.presets),n=[],o=[],l="__custom",c=!1,p=!1,d="",i=document.createElement("div");i.className="pp-wgk-presetbar",i.setAttribute("role","group"),i.setAttribute("aria-label","Plugin presets");let u=document.createElement("button");u.type="button",u.className="pp-wgk-preset-arrow pp-wgk-preset-prev",u.textContent="\u25C0",u.title="Previous preset",u.setAttribute("aria-label","Previous preset");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-next",g.textContent="\u25B6",g.title="Next preset",g.setAttribute("aria-label","Next preset");let h=document.createElement("span");h.className="pp-wgk-preset-pick";let b=document.createElement("select");b.className="pp-wgk-preset-select",b.setAttribute("aria-label","Preset"),b.title="Choose a factory or user preset",h.appendChild(b);let M=document.createElement("button");M.type="button",M.className="pp-wgk-preset-save",M.textContent="+ Save",M.title="Save the current knob positions as a custom preset",M.setAttribute("aria-label","Save current settings as a custom preset"),i.append(u,h,g,M);let f=document.createElement("form");f.className="pp-wgk-preset-form",f.hidden=!0;let _=document.createElement("input");_.type="text",_.className="pp-wgk-preset-input",_.maxLength=32,_.placeholder="Preset name",_.setAttribute("aria-label","New preset name"),_.autocomplete="off",_.spellcheck=!1;let S=document.createElement("button");S.type="submit",S.className="pp-wgk-preset-confirm",S.textContent="Save";let x=document.createElement("button");x.type="button",x.className="pp-wgk-preset-cancel",x.textContent="Cancel",f.append(_,S,x),r.append(i,f);let v=()=>[...t.map((P,y)=>({key:`f:${y}`,kind:"factory",name:P.name,values:P.values})),...n.map(P=>({key:`u:${P.id}`,kind:"user",name:P.name,values:P.values}))],E=()=>{let P=new Set,y=[];for(let C of o)P.has(C.paramId)||(P.add(C.paramId),y.push(C));return y},B=()=>{let P={};for(let y of E()){let C=y.getValue();Number.isFinite(C)&&(P[y.paramId]=C)}return P},R=(P,y)=>Object.prototype.hasOwnProperty.call(P,y.paramId)&&Number.isFinite(P[y.paramId])?P[y.paramId]:y.defaultValue,$=P=>{let y=E();if(y.length===0)return!1;for(let C of y){let O=C.getValue(),D=R(P.values,C);if(!Number.isFinite(O)||Math.abs(O-D)>Math.max(1e-4,Math.abs(D)*5e-4))return!1}return!0},V=()=>{let P=JSON.stringify([t.map(y=>y.name),n.map(y=>[y.id,y.name])]);if(P!==d){d=P,b.innerHTML="";let y=document.createElement("option");y.value="__custom",y.textContent="Custom",y.disabled=!0,b.appendChild(y);let C=document.createElement("optgroup");C.label="Factory Presets",t.forEach((D,q)=>{let re=document.createElement("option");re.value=`f:${q}`,re.textContent=D.name,C.appendChild(re)}),b.appendChild(C);let O=document.createElement("optgroup");if(O.label="User Saved Presets",n.length===0){let D=document.createElement("option");D.value="__none",D.textContent="No saved presets yet",D.disabled=!0,O.appendChild(D)}else n.forEach(D=>{let q=document.createElement("option");q.value=`u:${D.id}`,q.textContent=D.name,O.appendChild(q)});b.appendChild(O)}b.value=l,b.value!==l&&(b.value="__custom")},Y=()=>{if(p||c)return;let y=v().find(C=>$(C));l=y?y.key:"__custom",V()},A=(P,y,C)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:P,presetKind:y,values:{...C}}}))}catch{}},T=P=>{p=!0;try{let y=new Map;for(let C of E())y.set(C.paramId,R(P.values,C));for(let C of o){let O=y.get(C.paramId);if(O!==void 0)try{C.apply(O)}catch{}}}finally{p=!1}l=P.key,V(),A(P.name,P.kind,B())},X=P=>{let y=v();if(y.length===0)return;let C=y.findIndex(q=>q.key===l),O=C<0?P>0?0:y.length-1:(C+P+y.length)%y.length;T(y[O]);let D=b.value;b.value=D};u.addEventListener("click",()=>X(-1)),g.addEventListener("click",()=>X(1)),b.addEventListener("change",()=>{let P=v().find(y=>y.key===b.value);P?T(P):V()});let ve="",ye=()=>{let P=v().find(C=>C.key===l),y=`My Preset ${n.length+1}`;P&&P.name.toLowerCase()!=="init"&&(y=`${P.name} Custom`),n.some(C=>C.name.toLowerCase()===y.toLowerCase())&&(y=`My Preset ${n.length+1}`),ve=y,_.value=y,f.hidden=!1,window.setTimeout(()=>{try{_.focus({preventScroll:!0}),_.select()}catch{}},0)},j=()=>{f.hidden=!0},me=(P,y)=>{M.textContent=P,M.dataset.state=y?"saved":"error",window.setTimeout(()=>{c||(M.textContent="+ Save",delete M.dataset.state)},1300)},w=async()=>{let P=_.value.trim().slice(0,32)||ve||`My Preset ${n.length+1}`,y=B(),C=n.find(q=>q.name.toLowerCase()===P.toLowerCase()),O="";if(C)C.values=y,C.createdAt=Date.now(),O=`u:${C.id}`;else{dt+=1;let q=`p${Date.now().toString(36)}${dt.toString(36)}`;n.push({id:q,name:P,values:y,createdAt:Date.now()}),O=`u:${q}`}let D=await Kt(s,n);c||(j(),l=O,V(),me(D?"Saved":"Save failed",D),A(P,"user",y))};M.addEventListener("click",()=>{if(!f.hidden){j();return}ye()}),x.addEventListener("click",()=>{j();try{M.focus({preventScroll:!0})}catch{}}),_.addEventListener("keydown",P=>{P.key==="Escape"&&(P.preventDefault(),j())}),f.addEventListener("submit",P=>{P.preventDefault(),w()});let z=()=>{window.setTimeout(Y,0)};e.addEventListener("pointerup",z),e.addEventListener("keyup",z),e.addEventListener("wheel",()=>window.setTimeout(Y,30),{passive:!0});let Z={node:null,element:i,addControl:P=>{o.push(P)}};return Be=Z,V(),(async()=>{let P=await jt(s);if(c)return;n=P;let y=v();l.startsWith("u:")&&!y.some(C=>C.key===l)&&(l="__custom"),V(),Y()})(),{element:i,destroy:()=>{c=!0,Be===Z&&(Be=null),e.removeEventListener("pointerup",z),e.removeEventListener("keyup",z)}}}function St(e){Me("pp-wgk-base",Ne);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let d of["tl","tr","bl","br"]){let i=document.createElement("span");i.className=`pp-wgk-screw pp-wgk-screw--${d}`,r.appendChild(i)}let a=document.createElement("div");a.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let d=document.createElement("span");d.className="pp-wgk-kicker",d.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(d)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),s.appendChild(t),a.appendChild(s),e.subtitle){let d=He(e.subtitle);d.className="pp-wgk-subtitle",a.appendChild(d)}let l=Jt(r,a,e);r.appendChild(a);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,r.appendChild(c));let p=document.createElement("div");return p.className="pp-wgk-body",r.appendChild(p),{root:r,body:p,header:a,titleEl:t,taglineEl:c,presetBar:l.element}}function Mt(e=2,r={}){Me("pp-wgk-base",Ne);let a=document.createElement("div");return a.className="pp-wgk-grid",a.style.setProperty("--wgk-cols",String(e)),r.gap&&a.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(a.dataset.narrow="true",a.style.setProperty("--wgk-narrow",String(r.narrowCols))),a}function qe(e){Me("pp-wgk-base",Ne);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var Ye=0;function Xt(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function Zt(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function Pt(e,r,a,s={}){Me("pp-wgk-base",Ne),Ye+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Ye}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||Fe,o=s.size||70,l=s.cap||"obsidian",c=s.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":wt),p=t.label||t.id,d=document.createElement("div");if(d.className="pp-wgk-knob",d.style.setProperty("--wgk-knob-size",`${o}px`),d.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let A=He(p.toUpperCase());A.className="pp-wgk-knob-label",A.title=p,d.appendChild(A)}let i=document.createElement("div");i.className="pp-wgk-knob-stage",i.tabIndex=0,i.setAttribute("role","slider"),i.setAttribute("aria-label",p);let u=ke(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),g=Ht(l,n,c,Ye,u);i.appendChild(g),d.appendChild(i);let h=null;s.showValue!==!1&&(h=He(""),h.className="pp-wgk-knob-value",d.appendChild(h));let b=g.querySelector(".pp-wgk-knob-arc"),M=g.querySelector(".pp-wgk-knob-arc-glow"),f=g.querySelector(".pp-wgk-knob-pointer"),_=document.createElement("span");_.className="pp-wgk-knob-aura",_.setAttribute("aria-hidden","true"),i.insertBefore(_,g),e&&ir(e,d,i,M,b,n);let S=Number(t.minValue),x=Number(t.maxValue),v=Number(t.defaultValue),E=We(t,ke(t,Number.isFinite(a)?a:v)),B=()=>{let A=ke(t,E),T=-135+A*270;if(b&&M)if(A>.004){let X=xt(50,50,41.5,-135,T);b.setAttribute("d",X),M.setAttribute("d",X),b.style.opacity="1",M.style.opacity="0.7"}else b.setAttribute("d",""),M.setAttribute("d","");f&&f.setAttribute("transform",`rotate(${T.toFixed(2)} 50 50)`),h&&(h.textContent=lt(t,E)),i.setAttribute("aria-valuemin",String(S)),i.setAttribute("aria-valuemax",String(x)),i.setAttribute("aria-valuenow",String(E)),i.setAttribute("aria-valuetext",lt(t,E))},R=(A,T=!1)=>{if(!Number.isFinite(A))return;let X=We(t,ke(t,A));if(!T&&Math.abs(X-E)<1e-12){B();return}E=X,B(),T&&(s.onInput?s.onInput(E):ft(e,t.id,E),Zt(d,t.id,E))},$=(A,T=!1)=>R(We(t,J(A)),T),V=null;i.addEventListener("pointerdown",A=>{if(!(A.button!==void 0&&A.button!==0)){V={pointerId:A.pointerId,startY:A.clientY,startNorm:ke(t,E)};try{i.setPointerCapture(A.pointerId)}catch{}i.style.cursor="grabbing",i.focus({preventScroll:!0}),A.preventDefault()}}),i.addEventListener("pointermove",A=>{if(!V||V.pointerId!==A.pointerId)return;let T=A.shiftKey?480:150;$(V.startNorm+(V.startY-A.clientY)/T,!0)});let Y=A=>{!V||A&&V.pointerId!==A.pointerId||(V=null,i.style.cursor="ns-resize")};return i.addEventListener("pointerup",Y),i.addEventListener("pointercancel",Y),i.addEventListener("lostpointercapture",Y),i.addEventListener("wheel",A=>{A.preventDefault();let T=ke(t,E),X=(A.deltaY<0?1:-1)*(A.shiftKey?.008:.025);$(T+X,!0)},{passive:!1}),i.addEventListener("dblclick",()=>R(v,!0)),i.addEventListener("keydown",A=>{let T=ke(t,E);if(A.key==="ArrowUp"||A.key==="ArrowRight")T+=A.shiftKey?.1:.02;else if(A.key==="ArrowDown"||A.key==="ArrowLeft")T-=A.shiftKey?.1:.02;else if(A.key==="PageUp")T+=.1;else if(A.key==="PageDown")T-=.1;else if(A.key==="Home")T=0;else if(A.key==="End")T=1;else return;A.preventDefault(),$(T,!0)}),e&&Et(e,{paramId:t.id,getValue:()=>E,apply:A=>R(A,!0),defaultValue:v}),Xt(d,t.id,A=>R(A,!1)),B(),{el:d,info:t,getValue:()=>E,setValue:R,setFromCode:A=>{Number.isFinite(A)&&(E=We(t,ke(t,A)),B())}}}function et(e,r,a={}){Me("pp-wgk-base",Ne);let s=a.accent||Fe,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${a.variant||"segment"}`,t.style.setProperty("--wgk-accent",s);let n=Math.max(1,a.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),a.ariaLabel&&t.setAttribute("role","group"),a.ariaLabel&&t.setAttribute("aria-label",a.ariaLabel);let o=[],l=ie(Math.round(r),0,Math.max(0,e.length-1)),c=ie(Math.round(a.defaultIndex??r),0,Math.max(0,e.length-1)),p=()=>{o.forEach((i,u)=>{let g=u===l;i.setAttribute("aria-pressed",String(g)),i.style.borderColor=g?s:"",i.style.background=g?a.variant==="push"?"":`color-mix(in srgb, ${s} 24%, rgba(12,16,22,0.78))`:"",i.style.color=g?a.variant==="push"?"":"#ffffff":"",i.style.boxShadow=g&&a.variant!=="push"?`0 0 12px color-mix(in srgb, ${s} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((i,u)=>{let g=document.createElement("button");g.type="button",g.className="pp-wgk-btn",g.title=i,g.setAttribute("aria-label",i);let h=He(i);h.style.display="block",h.style.overflow="hidden",h.style.textOverflow="ellipsis",h.style.whiteSpace="nowrap",g.appendChild(h),g.addEventListener("click",()=>{l!==u&&(l=u,p(),a.onChange&&a.onChange(l))}),o.push(g),t.appendChild(g)});let d=(i,u=!1)=>{let g=ie(Math.round(i),0,Math.max(0,e.length-1));if(g===l){p();return}l=g,p(),u&&a.onChange&&a.onChange(l)};if(a.node&&a.paramId){let i=a.paramId;Et(a.node,{paramId:i,getValue:()=>l,apply:u=>{let g=ie(Math.round(u),0,Math.max(0,e.length-1));d(g,!0),ft(a.node,i,g)},defaultValue:c})}return p(),{el:t,getIndex:()=>l,setIndex:d}}var Se=32,le=64,ut=new WeakMap;function er(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function gt(e,r=0,a=1){let s=Number(e);return Number.isFinite(s)?ie(s,r,a):r}function mt(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(Se),wave:new Float32Array(le),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function tr(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let s=r.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(a=s)}}catch{}if(!a)try{let s=r&&r.context;if(s&&typeof s.createAnalyser=="function"&&typeof r.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function rr(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,s=null;try{a&&typeof a.getMeterState=="function"&&(s=a.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of o){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(t=Math.max(t,Math.min(1.5,p)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of l){let p=Number(s[c]);Number.isFinite(p)&&p>=0&&(n=Math.max(n,Math.min(1.5,p)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=gt(t),e.meterPeak=gt(n)}function ar(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let s=e.lastSample>0?ie((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,tr(e),rr(e,r);let t=0,n=0,o=0,l=0,c=0,p=e.analyser;if(p)try{if(e.timeFloat){p.getFloatTimeDomainData(e.timeFloat);let f=e.timeFloat,_=0,S=0;for(let v=0;v<f.length;v++){let E=f[v];_+=E*E;let B=E<0?-E:E;B>S&&(S=B)}t=Math.sqrt(_/Math.max(1,f.length)),n=S;let x=Math.max(1,Math.floor(f.length/le));for(let v=0;v<le;v++)a.wave[v]=ie(f[Math.min(f.length-1,v*x)]||0,-1,1)}else if(e.timeBytes){p.getByteTimeDomainData(e.timeBytes);let f=e.timeBytes,_=0,S=0;for(let v=0;v<f.length;v++){let E=(f[v]-128)/128;_+=E*E;let B=E<0?-E:E;B>S&&(S=B)}t=Math.sqrt(_/Math.max(1,f.length)),n=S;let x=Math.max(1,Math.floor(f.length/le));for(let v=0;v<le;v++)a.wave[v]=ie(((f[Math.min(f.length-1,v*x)]||128)-128)/128,-1,1)}if(e.freq){p.getByteFrequencyData(e.freq);let f=e.freq.length,_=Math.max(2,Math.floor(f*.06)),S=Math.max(_+1,Math.floor(f*.28)),x=Math.max(S+1,Math.floor(f*.82)),v=(E,B)=>{let R=0,$=Math.min(f,B);for(let V=E;V<$;V++)R+=e.freq[V];return $>E?R/($-E)/255:0};o=v(1,_),l=v(_,S),c=v(S,x);for(let E=0;E<Se;E++){let B=E/Se,R=(E+1)/Se,$=Math.max(1,Math.floor(1+Math.pow(B,1.8)*(f-2))),V=Math.max($+1,Math.floor(1+Math.pow(R,1.8)*(f-2))),Y=0;for(let A=$;A<Math.min(f,V);A++)Y=Math.max(Y,e.freq[A]);a.spectrum[E]=Math.pow(Y/255,.82)}}}catch{}let d=J(Math.max(t*2.8,e.meterLevel));n=J(Math.max(n*1.35,e.meterPeak,d*.82));let i=d>.014||n>.03;if(!p)for(let f=0;f<Se;f++){let _=i?n*Math.pow(1-f/Se,.8)*(.55+.45*Math.sin(r*.004+f*.7)):0;a.spectrum[f]+=(Math.max(0,_)-a.spectrum[f])*.25}let u=ie(s*28,.05,.7),g=ie(s*6.5,.02,.25);a.level+=(d-a.level)*(d>a.level?u:g),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-s*5.2)),a.bass+=(J(o*1.25)-a.bass)*(o>a.bass?.45:.16),a.mid+=(J(l*1.2)-a.mid)*(l>a.mid?.45:.16),a.high+=(J(c*1.35)-a.high)*(c>a.high?.45:.16),a.active=i,a.time=r/1e3,e.slowLevel+=(d-e.slowLevel)*(d>e.slowLevel?.12:.045);let h=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let b=J(Math.max(h*2.2,(n-e.slowLevel*.55)*1.15));a.transient=b,b>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,b*1.15)),e.springVel+=b*6.5),e.kick*=Math.exp(-s*4.8);let M=i?a.level*.55+a.peak*.65:0;return e.springVel+=(M-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=J(Math.max(e.kick,e.spring*.55)),a}function nr(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=mt(e);return a.triedAnalyser=!0,a}let r=ut.get(e);return r||(r=mt(e),ut.set(e,r)),r}function ht(e){let r=nr(e);return ar(r,er())}var Ie=[],sr=new WeakMap,bt=new WeakMap,Je=new WeakMap,Le=0,Ue=0;function ir(e,r,a,s,t,n){Ie.push({node:e,el:r,stage:a,glowEl:s,arcEl:t,accent:n,deadFrames:0}),dr()}function or(e){let r=(e||Fe).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function Qe(e,r){let[a,s,t]=or(e);return`rgba(${a},${s},${t},${J(r).toFixed(3)})`}function lr(e,r){if(!e||bt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",a.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(le),new Float32Array(le),new Float32Array(le)],deadFrames:0};r.overlayList.push(n),bt.set(e,n)}function pr(e,r,a,s){let t=Je.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Je.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>lr(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function cr(e,r,a){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let o=t.width,l=t.height;n.clearRect(0,0,o,l);let c=a/1e3,p=r.level,d=r.peak,i=Math.min(1.4,r.spring),u=J(p*.62+i*.48+d*.18),g=Fe;e.trails.pop();let h=new Float32Array(le);for(let v=0;v<le;v++){let E=r.wave[v]||0,B=Math.sin(c*2.2+v*.36)*.14+Math.sin(c*3.7+v*.91)*.05;h[v]=E*(.35+d*.9+i*.35)+B*(r.active?.25:.55)}e.trails.unshift(h),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let b=l*.58,M=l*(.04+Math.min(.14,u*.1+d*.055));for(let v=e.trails.length-1;v>=0;v--){let E=e.trails[v],B=(.1+u*.32)*(1-v*.3);n.beginPath();for(let R=0;R<le;R++){let $=R/(le-1)*o,V=b+E[R]*M;R===0?n.moveTo($,V):n.lineTo($,V)}n.strokeStyle=Qe(g,B),n.lineWidth=Math.max(.7,(.8+u*1.35)*(1-v*.2)*(o/480)),n.lineJoin="round",n.shadowColor=g,n.shadowBlur=4+d*8+i*5,n.stroke()}let f=Se,_=Math.max(1,o*.0035),S=Math.max(1.2,(o-_*(f-1))/f-_),x=l*(.06+Math.min(.2,u*.15+i*.06));for(let v=0;v<f;v++){let E=r.spectrum[v]||0;!r.active&&E<.01&&(E=.05+.05*Math.max(0,Math.sin(c*2.4+v*.55)));let B=Math.pow(J(E),.85)*(.35+u*.75),R=Math.max(1,B*x),$=v*(S+_),V=n.createLinearGradient(0,l,0,l-R);V.addColorStop(0,Qe(Fe,.08+u*.18)),V.addColorStop(.65,Qe($e,.2+u*.3)),V.addColorStop(1,`rgba(74,222,128,${(.16+u*.42).toFixed(3)})`),n.fillStyle=V,n.shadowColor=g,n.shadowBlur=2+d*5,n.fillRect($,l-R,S,R)}n.restore()}function Xe(e){Le=0;let r=!1;for(let a=Ie.length-1;a>=0;a--){let s=Ie[a];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&Ie.splice(a,1);continue}s.deadFrames=0,r=!0;let t=s.el.closest(".pp-wgk");t&&pr(t,s.node,s.accent,e);let n=ht(s.node),o=J(n.level*.52+n.peak*.42+n.kick*.55),l=ie(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),s.stage.style.setProperty("--wgk-spring",l.toFixed(3)),s.stage.classList.toggle("is-hot",o>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=ie(.28+n.level*.32+l*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${s.accent})`:"")}Ie.forEach(a=>{if(!a.el.isConnected)return;let s=a.el.closest(".pp-wgk");if(!s)return;let t=Je.get(s);if(!t)return;let n=ht(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(r=!0,cr(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let l=sr.get(o);if(!l)continue;let c=Number(o.dataset.ppSet||"0");e-c>160&&l.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",J(n.level*.5+n.kick*.7).toFixed(3))}}),r?(Ue=0,Le=requestAnimationFrame(Xe)):(Ue+=1,Ue<40&&(Le=requestAnimationFrame(Xe)))}function dr(){typeof requestAnimationFrame=="function"&&(Le||(Ue=0,Le=requestAnimationFrame(Xe)))}var Re="#a3e635",tt=["Normal","Reverse","1/32 Stutter","Tape Stop","Bandpass Filter"],rt=["N","REV","1/32","STOP","BP"],At=["#94a3b8","#f472b6","#fbbf24","#fb923c","#38bdf8"],ur=[0,0,1,0,0,2,0,0,0,0,1,0,0,3,0,4],Ct={identifier:"com.riffbox.wam.sliceloop-16",name:"PocketProd SliceLoop 16",vendor:"PocketProd.",description:"Tempo-synced 16-step buffer slicer with Normal, Reverse, 1/32 Stutter, Tape Stop and Bandpass Filter effects per step.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","slicer","glitch","stutter","reverse","tape stop","looperator","16 step"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},gr=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=a,n=Math.PI,o=[0,0,1,0,0,2,0,0,0,0,1,0,0,3,0,4],l=["Normal","Reverse","1/32 Stutter","Tape Stop","Bandpass Filter"],c=(i,u,g)=>i<u?u:i>g?g:i,p=i=>i>1?1+Math.tanh(i-1)*.15:i<-1?-1-Math.tanh(-i-1)*.15:i;class d extends s{constructor(u){super(u),this._blocks=0}_generateWamParameterInfo(){let u={tempo:new t("tempo",{type:"float",label:"Tempo (Sync)",defaultValue:120,minValue:70,maxValue:180,exponent:.4,units:"BPM"}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:1,minValue:0,maxValue:1,units:""})};for(let g=0;g<16;g++)u["s"+g]=new t("s"+g,{type:"choice",label:"Step "+(g+1),defaultValue:o[g],minValue:0,maxValue:4,choices:l});return u}_initialize(){super._initialize();let u=r.sampleRate||48e3;this._sr=u;let g=Math.ceil(u*1.8)+64;this._size=g,this._ringL=new Float32Array(g),this._ringR=new Float32Array(g),this._write=0,this._stepPos=0,this._stepK=0,this._stepStart=0,this._stopPos=-1,this._lastIdx=-1,this._lastMode=-1,this._ramp=0,this._lastOutL=0,this._lastOutR=0,this._ic1L=0,this._ic2L=0,this._ic1R=0,this._ic2R=0,this._blocks=0,this._meter={step:0,phase:0,mode:0}}_process(u,g,h,b){let M=h[0],f=b[0];if(!f||f.length===0)return;let _=this._sr||r.sampleRate||48e3,S=this._parameterInterpolators,x=F=>S[F].values[u],v=c(x("tempo"),70,180),E=c(x("mix"),0,1),B=Math.max(32,_*(60/v)/4),R=1/B,$=Math.max(16,Math.floor(B*.5)),V=this._modes||(this._modes=new Int8Array(16));for(let F=0;F<16;F++){let U="s"+F,H=S[U]?S[U].values[u]:o[F];V[F]=c(Math.round(Number.isFinite(H)?H:o[F]),0,4)}let Y=!!(M&&M.length>0),A=Y?M.length:0,T=Y?M[0]:null,X=Y&&A>1?M[1]:T,ve=f[0],ye=f.length>1?f[1]:null,j=this._ringL,me=this._ringR,w=this._size,z=this._write,Z=this._stepPos,Q=this._stepK,P=this._stepStart,y=this._stopPos,C=this._lastIdx,O=this._lastMode,D=this._ramp,q=this._lastOutL,re=this._lastOutR,pe=this._ic1L,he=this._ic2L,ce=this._ic1R,be=this._ic2R,_e=1,fe=0,xe=0,Ee=0,m=(F,U)=>{let H=U%w;H<0&&(H+=w);let W=H|0,K=H-W,ee=W+1>=w?0:W+1,ae=F[W],ne=F[ee];return ae+(ne-ae)*K};for(let F=u;F<g;F++){let U=T?T[F]:0,H=X?X[F]:U,W=Number.isFinite(U)?U:0,K=Number.isFinite(H)?H:0,ee=Math.floor(Z),ae=(ee%16+16)%16,ne=Z-ee,N=V[ae];ae!==C?(C=ae,Q=0,P=z,y=z-1,D=48,O=N,N===4&&(pe=0,he=0,ce=0,be=0,Ee=0)):N!==O&&(O=N,y=z-1,D=48,N===4&&(pe=0,he=0,ce=0,be=0,Ee=0)),j[z]=W,me[z]=K;let de=W,ue=K;if(N===1){let G=P-1-Q;de=m(j,G),ue=m(me,G)}else if(N===2){let G=P+Q%$;de=m(j,G),ue=m(me,G)}else if(N===3){let G=Math.pow(Math.max(0,1-ne),1.7);de=m(j,y),ue=m(me,y),y+=G;let ge=1-ne*ne*ne;de*=ge,ue*=ge}else if(N===4){if((Ee++&7)===0){let Pe=c(500*Math.pow(8.4,ne),120,Math.min(9e3,_*.42)),Ae=Math.tan(n*Pe/_);_e=1/(1+Ae*(Ae+.45)),fe=Ae*_e,xe=Ae*fe}let G=W-he,ge=_e*pe+fe*G,Ve=he+fe*pe+xe*G;pe=2*ge-pe,he=2*Ve-he,de=ge*1.3,G=K-be,ge=_e*ce+fe*G,Ve=be+fe*ce+xe*G,ce=2*ge-ce,be=2*Ve-be,ue=ge*1.3}let oe=W*(1-E)+de*E,se=K*(1-E)+ue*E;if(D>0){let G=1-D/48;oe=q+(oe-q)*G,se=re+(se-re)*G,D--}Number.isFinite(oe)||(oe=0),Number.isFinite(se)||(se=0),oe=p(oe),se=p(se),ve[F]=oe,ye&&(ye[F]=se),q=oe,re=se,z++,z>=w&&(z=0),Q++,Z+=R,Z>=16&&(Z-=16)}this._write=z,this._stepPos=Z,this._stepK=Q,this._stepStart=P,this._stopPos=y,this._lastIdx=C,this._lastMode=O,this._ramp=D,this._lastOutL=q,this._lastOutR=re,this._ic1L=pe,this._ic2L=he,this._ic1R=ce,this._ic2R=be;let k=Math.floor(Z),I=(k%16+16)%16,L=Z-k;if(this._meter={step:I,phase:L,mode:O},this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{step:I,phase:L,mode:O}})}catch{}}}}if(!a.PocketProdSliceLoop16Processor){a.PocketProdSliceLoop16Processor=d;try{r.registerProcessor(e,d)}catch(i){console.warn(i)}}return d},je=class extends ot{static async addModules(r,a){await super.addModules(r,a),await we(r.audioWorklet,gr,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={step:0,phase:0,mode:0},this.port.addEventListener("message",a=>{let s=a.data;s&&s.__ppMeter&&(this._meterState=s.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},at=class extends nt{constructor(r,a){super(r,a),Object.assign(this._descriptor,Ct)}async createAudioNode(){await je.addModules(this.audioContext,this.moduleId);let r=new je(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},s={};try{let[m,k]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=m||{},s=k||{}}catch(m){console.warn("SliceLoop 16 GUI could not read parameters",m)}let t=new Map;for(let m of Object.values(a)){if(!m||typeof m!="object")continue;let k=typeof m.id=="string"&&m.id?m.id:"";k&&t.set(k,{...m,id:k})}let n=m=>{let k=s[m]?.value;return Number.isFinite(k)?k:t.get(m)?.defaultValue??0},o=m=>{let k={};for(let[I,L]of Object.entries(m))!t.get(I)||!Number.isFinite(L)||(k[I]={id:I,value:L,normalized:!1});Object.keys(k).length!==0&&Promise.resolve(r.setParameterValues(k)).catch(()=>{})},l=(m,k)=>o({[m]:k}),c=m=>Math.max(0,Math.min(1,Number.isFinite(m)?m:0)),p=[];for(let m=0;m<16;m++){let k="s"+m,I=s[k]?.value,L=t.has(k)?t.get(k).defaultValue:ur[m];p.push(Math.max(0,Math.min(4,Math.round(Number.isFinite(I)?I:L))))}let d=0,i=0,u=[{name:"Classic",steps:[0,0,1,0,0,2,0,0,0,0,1,0,0,3,0,4]},{name:"Stutter",steps:[0,2,2,2,0,2,2,2,0,2,2,2,0,2,2,2]},{name:"Reverse",steps:[1,0,1,0,0,1,0,0,1,0,1,0,0,1,0,0]},{name:"Filter",steps:[4,4,0,4,0,4,4,0,4,0,4,4,0,4,0,4]}],g=[.36,.62,.9,.74,.52],h=St({title:"SliceLoop 16",subtitle:"BUFFER SLICER",tagline:"Touch-editable 16-step buffer slicer with glowing neon step bars, playhead sync and instant pattern thumbnails.",accent:Re,variant:"obsidian",screws:!0,presetId:Ct.identifier,presets:[{name:"Classic",values:{tempo:120,mix:1,s0:0,s1:0,s2:1,s3:0,s4:0,s5:2,s6:0,s7:0,s8:0,s9:0,s10:1,s11:0,s12:0,s13:3,s14:0,s15:4}},{name:"Stutter",values:{tempo:120,mix:1,s0:0,s1:2,s2:2,s3:2,s4:0,s5:2,s6:2,s7:2,s8:0,s9:2,s10:2,s11:2,s12:0,s13:2,s14:2,s15:2}},{name:"Reverse Swell",values:{tempo:120,mix:.9,s0:1,s1:0,s2:1,s3:0,s4:0,s5:1,s6:0,s7:0,s8:1,s9:0,s10:1,s11:0,s12:0,s13:1,s14:0,s15:0}},{name:"Filter Chop",values:{tempo:120,mix:.9,s0:4,s1:4,s2:0,s3:4,s4:0,s5:4,s6:4,s7:0,s8:4,s9:0,s10:4,s11:4,s12:0,s13:4,s14:0,s15:4}},{name:"Tape Stop Hits",values:{tempo:120,mix:1,s0:0,s1:3,s2:0,s3:0,s4:1,s5:0,s6:3,s7:0,s8:0,s9:3,s10:0,s11:2,s12:0,s13:3,s14:0,s15:4}},{name:"Glitch Fill",values:{tempo:120,mix:1,s0:0,s1:0,s2:2,s3:2,s4:0,s5:2,s6:0,s7:1,s8:1,s9:0,s10:2,s11:2,s12:3,s13:2,s14:4,s15:2}},{name:"1/4 Slice",values:{tempo:120,mix:.95,s0:0,s1:0,s2:0,s3:0,s4:4,s5:0,s6:1,s7:0,s8:0,s9:0,s10:0,s11:0,s12:4,s13:0,s14:1,s15:0}},{name:"Gate Chop",values:{tempo:120,mix:1,s0:0,s1:3,s2:0,s3:3,s4:0,s5:0,s6:3,s7:0,s8:3,s9:0,s10:0,s11:3,s12:0,s13:3,s14:0,s15:4}}]}),b=h.root,M=h.body;b.style.background="radial-gradient(120% 90% at 22% 0%, rgba(77, 124, 15, 0.28), transparent 58%), linear-gradient(160deg, #111a0d 0%, #070a05 52%, #0d140a 100%)",Me("pp-sl16-style",`.pp-sl16-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(163,230,53,0.24);background:#070b05;touch-action:none;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 18px rgba(0,0,0,0.4);}
.pp-sl16-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;min-width:0;}
.pp-sl16-preset{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;min-height:52px;padding:4px 3px 3px;border:1px solid rgba(255,255,255,0.1);border-radius:9px;background:linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.18));color:#b6c6a4;font-family:inherit;font-size:8px;font-weight:700;cursor:pointer;touch-action:manipulation;overflow:hidden;}
.pp-sl16-preset canvas{display:block;width:100%;height:22px;border-radius:4px;background:rgba(0,0,0,0.35);}
.pp-sl16-preset span{display:block;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;}
.pp-sl16-preset[aria-pressed="true"]{border-color:#a3e635;color:#f7fee7;background:linear-gradient(180deg, rgba(163,230,53,0.22), rgba(54,83,20,0.24));box-shadow:0 0 12px rgba(163,230,53,0.26), inset 0 1px 0 rgba(255,255,255,0.2);}
.pp-sl16-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(163,230,53,0.2);background:rgba(0,0,0,0.28);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-sl16-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#ecfccb;}
.pp-sl16-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#bef264;letter-spacing:0.06em;}`);let f=document.createElement("div");f.className="pp-sl16-strip";let _=document.createElement("span"),S=document.createElement("span");f.append(_,S),M.appendChild(f);let x=document.createElement("canvas");x.width=480,x.height=214,x.className="pp-sl16-canvas",x.setAttribute("aria-label","SliceLoop 16 touch-editable 16-step bar editor"),M.appendChild(x),M.appendChild(qe("Pattern Thumbnails"));let v=document.createElement("div");v.className="pp-sl16-presets";let E=[],B=()=>{E.forEach((m,k)=>m.btn.setAttribute("aria-pressed",String(k===i)))};u.forEach((m,k)=>{let I=document.createElement("button");I.type="button",I.className="pp-sl16-preset",I.title=m.name,I.setAttribute("aria-label",`${m.name} slice pattern`);let L=document.createElement("canvas");L.width=96,L.height=28;let F=document.createElement("span");F.textContent=m.name,I.append(L,F);let U=L.getContext("2d");if(U){let H=L.width,W=L.height;U.clearRect(0,0,H,W),U.fillStyle="rgba(163,230,53,0.07)",U.fillRect(0,0,H,W);for(let K=0;K<16;K++){let ee=m.steps[K],ae=3+g[ee]*(W-6),ne=3+K*((H-6)/16),N=(H-6)/16-1.4;U.fillStyle=At[ee],U.globalAlpha=ee===0?.4:.95,U.fillRect(ne,W-2-ae,N,ae)}U.globalAlpha=1}I.addEventListener("click",()=>{i=k;for(let W=0;W<16;W++)p[W]=m.steps[W];d=0;let H={};for(let W=0;W<16;W++)H[`s${W}`]=p[W];o(H),$.setIndex(p[d]),Y(),R.textContent=`Step ${String(d+1).padStart(2,"0")} Mode`,B(),j()}),E.push({btn:I}),v.appendChild(I)}),M.appendChild(v);let R=qe("Step 01 Mode");M.appendChild(R);let $=et(rt,p[d],{accent:Re,variant:"key",columns:5,ariaLabel:"Selected step mode",onChange:m=>{p[d]=m,i=-1,l("s"+d,m),Y(),B(),j()}});M.appendChild($.el);let V=p.map((m,k)=>et(rt,m,{accent:Re,variant:"key",columns:5,ariaLabel:`Step ${k+1} mode`,node:r,paramId:`s${k}`,defaultIndex:Math.round(t.get(`s${k}`)?.defaultValue??m),onChange:I=>{p[k]=I,i=-1,k===d&&$.setIndex(I),B(),j()}})),Y=()=>{for(let m=0;m<V.length;m++)V[m].setIndex(p[m])};t.get("tempo")&&(t.get("tempo").format=m=>`${Math.round(m)} BPM`),t.get("mix")&&(t.get("mix").format=m=>`${Math.round(m*100)}%`),M.appendChild(qe("Transport"));let A=Mt(2,{gap:"6px 8px"}),T=new Map,X=[],ve=(m,k)=>{let I=t.get(m);if(!I)return;let L=Pt(r,I,n(m),{accent:k,size:62,cap:"obsidian"});T.set(m,L),X.push({id:m,knob:L}),A.appendChild(L.el)};ve("tempo",Re),ve("mix","#f2ede2"),M.appendChild(A);let ye=(m,k)=>{let I=T.get(m);return I&&Number.isFinite(I.getValue())?I.getValue():n(m)||k},j=()=>{_.textContent=`${Math.round(ye("tempo",120))} BPM \xB7 STEP ${String(d+1).padStart(2,"0")} ${tt[p[d]].toUpperCase()}`,S.textContent=i>=0?u[i].name.toUpperCase():"CUSTOM"};j(),B();let me=m=>{let k=m&&m.detail&&m.detail.data;if(!k||!k.id)return;let I=t.get(k.id);if(!I)return;let L=Number(k.value);if(Number.isFinite(L)){if(k.normalized&&(L=I.minValue+L*(I.maxValue-I.minValue)),/^s\d+$/.test(k.id)){let F=parseInt(k.id.slice(1),10);F>=0&&F<16&&(p[F]=Math.max(0,Math.min(4,Math.round(L))),i=-1,V[F].setIndex(p[F]),F===d&&$.setIndex(p[F]),B(),j());return}for(let F of X)F.id===k.id&&F.knob.setFromCode(L);j()}};r.addEventListener("wam-automation",me);let w=x.getContext("2d"),z=18,Z=18,Q=24,P=34,y=!1,C=0,O=-1,D=0,q=!0,re=0,pe=-1,he=0,ce=m=>{let k=x.getBoundingClientRect();if(!k.width||!k.height)return-1;let I=(m.clientX-k.left)/k.width*x.width,L=x.width-z-Z,F=Math.floor((I-z)/L*16);return F>=0&&F<16?F:-1},be=m=>{m<0||m>=16||p[m]!==C&&(p[m]=C,i=-1,V[m].setIndex(C),l("s"+m,C),m===d&&$.setIndex(C),B(),j())},_e=m=>{let k=ce(m);if(!(k<0)){d=k,C=(p[k]+1)%5,p[k]=C,i=-1,V[k].setIndex(C),O=k,y=!0;try{x.setPointerCapture(m.pointerId)}catch{}l("s"+k,C),$.setIndex(C),R.textContent=`Step ${String(k+1).padStart(2,"0")} Mode`,B(),j(),m.preventDefault()}},fe=m=>{if(!y)return;let k=ce(m);k<0||k===O||(O=k,be(k),m.preventDefault())},xe=()=>{y=!1,O=-1};x.addEventListener("pointerdown",_e),x.addEventListener("pointermove",fe),x.addEventListener("pointerup",xe),x.addEventListener("pointercancel",xe);let Ee=()=>{if(!q)return;let m=typeof r.getMeterState=="function"?r.getMeterState():{step:0,phase:0,mode:0},k=Number.isFinite(m.step)?(Math.round(m.step)%16+16)%16:0,L=c(m.phase)-re;L<-.5?L+=1:L>.5&&(L-=1),re=(re+L*.35+1)%1,k!==pe&&(pe=k,he++%12===0&&j());let F=x.width,U=x.height;if(!w){D=requestAnimationFrame(Ee);return}w.clearRect(0,0,F,U);let H=w.createLinearGradient(0,0,0,U);H.addColorStop(0,"#101a0c"),H.addColorStop(.55,"#070b05"),H.addColorStop(1,"#0c1309"),w.fillStyle=H,w.fillRect(0,0,F,U);let W=F-z-Z,K=U-Q-P,ee=W/16,ae=Q+K;for(let N=0;N<=4;N++){let te=z+W*N/4;w.strokeStyle=N===0||N===4?"rgba(163,230,53,0.28)":"rgba(163,230,53,0.1)",w.lineWidth=1,w.beginPath(),w.moveTo(te,Q),w.lineTo(te,Q+K),w.stroke()}for(let N=0;N<=2;N++){let te=Q+K*N/2;w.strokeStyle="rgba(255,255,255,0.055)",w.beginPath(),w.moveTo(z,te),w.lineTo(z+W,te),w.stroke()}w.fillStyle="rgba(163,230,53,0.1)",w.fillRect(z+k*ee,Q,ee,K);for(let N=0;N<16;N++){let te=p[N],de=At[te],ue=Math.max(4,g[te]*(K-10)),oe=z+N*ee+2.5,se=Math.max(2,ee-5),G=ae-ue,ge=N===d,Ve=N===k;w.save(),w.shadowColor=te===0?"rgba(148,163,184,0.3)":de,w.shadowBlur=Ve?15:te===0?3:8;let Pe=w.createLinearGradient(0,G,0,ae),Ae=te===0?.45:1;Pe.addColorStop(0,de),Pe.addColorStop(.4,de),Pe.addColorStop(1,"rgba(8,12,7,0.35)"),w.globalAlpha=Ae,w.fillStyle=Pe,w.roundRect?(w.beginPath(),w.roundRect(oe,G,se,ue,Math.min(4,se/2)),w.fill()):w.fillRect(oe,G,se,ue),w.restore(),w.fillStyle=te===0?"rgba(226,232,240,0.65)":"rgba(255,255,255,0.94)",w.fillRect(oe+1,G+.5,Math.max(1,se-2),1.5),w.font='700 6.5px "JetBrains Mono", ui-monospace, monospace',w.textAlign="center",w.textBaseline="top",w.fillStyle=te===0?"rgba(203,213,225,0.72)":"#ffffff",w.fillText(rt[te],z+(N+.5)*ee,ae+5),ge&&(w.strokeStyle=Re,w.lineWidth=1.4,w.strokeRect(z+N*ee+1,Q+1,ee-2,K-2))}let ne=z+(k+re)/16*W;w.save(),w.strokeStyle="rgba(255,255,255,0.92)",w.lineWidth=1.7,w.shadowColor="rgba(247,254,231,0.8)",w.shadowBlur=8,w.beginPath(),w.moveTo(ne,Q),w.lineTo(ne,Q+K),w.stroke(),w.beginPath(),w.arc(ne,Q,3.4,0,Math.PI*2),w.fillStyle="#f7fee7",w.fill(),w.restore(),w.font='700 9px "JetBrains Mono", ui-monospace, monospace',w.textBaseline="top",w.textAlign="left",w.fillStyle="#bef264",w.fillText("16-STEP NEON SLICER \xB7 TAP / DRAG TO CYCLE MODE",z,7),w.textAlign="right",w.fillStyle="#ecfccb",w.fillText(`STEP ${String(k+1).padStart(2,"0")} \xB7 ${tt[p[k]].toUpperCase()}`,F-Z,7),w.textBaseline="bottom",w.textAlign="left",w.fillStyle="rgba(190,242,100,0.72)",w.fillText(`SELECTED ${String(d+1).padStart(2,"0")} \xB7 ${tt[p[d]].toUpperCase()}`,z,U-5),w.textAlign="right",w.fillStyle="rgba(236,252,203,0.75)",w.fillText(`${Math.round(ye("tempo",120))} BPM \xB7 1 BAR`,F-Z,U-5),D=requestAnimationFrame(Ee)};return D=requestAnimationFrame(Ee),b.disconnectGui=()=>{q=!1,cancelAnimationFrame(D),r.removeEventListener("wam-automation",me),x.removeEventListener("pointerdown",_e),x.removeEventListener("pointermove",fe),x.removeEventListener("pointerup",xe),x.removeEventListener("pointercancel",xe)},b}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{at as default};
