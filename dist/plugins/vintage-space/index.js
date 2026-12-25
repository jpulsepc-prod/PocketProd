var Xt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},_t=Xt,Zt=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let s=Math.min(this._availableWrite(n,o),t.length),p=Math.min(this._storageCapacity()-o,s),c=s-p;return this._copy(t,0,this.storage,o,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(o+s)%this._storageCapacity()),s}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let s=!Number.isInteger(t),p=Math.min(this._availableRead(n,o),s?t.length:t);if(s){let c=Math.min(this._storageCapacity()-n,p),u=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,u)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,s,p){for(let c=0;c<p;c++)o[s+c]=t[n+c]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},Et=Zt,ea=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,s=void 0){if(s===void 0?s=r.DefaultArrayCapacity:s=Math.max(s,r.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*s;return t.getStorageForCapacity(p,o)}constructor(t,n,o,s,p=void 0){if(!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=s,this._arrayElementSizeBytes=s.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new s(this._arrayLength),this._rb=new t(this._sab,s)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let s=!1;return this._rb.pop(t)===this._arrayLength&&(s=!0),s}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},ta=ea;var aa=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent);let s=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(s,Uint8Array)}constructor(t,n,o,s=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,u)=>{let l=0;switch(c){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=u,this._decodeEventType[u]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let s=0;return this._eventBytesView.setUint32(s,t),s+=4,this._eventBytesView.setUint8(s,this._encodeEventType[n]),s+=1,this._eventBytesView.setFloat64(s,Number.isFinite(o)?o:-1),s+=8,s}_encode(t){let n=0,{type:o,time:s}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[o];n=this._writeHeader(p,o,s);let{data:c}=t,u=this._encodeParameterId[c.id],{value:l,normalized:h}=c;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[o];n=this._writeHeader(p,o,s);let{data:c}=t,{currentBar:u,currentBarStarted:l,tempo:h,timeSigNumerator:g,timeSigDenominator:m,playing:w}=c;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,h),n+=8,this._eventBytesView.setUint8(n,g),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,w?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[o];n=this._writeHeader(p,o,s);let{data:c}=t,{bytes:u}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,u[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:g}=t;p=new TextEncoder().encode(g.instanceId)}else{let{data:g}=t;p=g.bytes}let c=p.length,u=this._eventSizeBytes[o];n=this._writeHeader(u+c,o,s),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let s=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(s in this._decodeParameterId))break;let u=this._decodeParameterId[s];return{type:n,time:o,data:{id:u,value:p,normalized:c}}}case"wam-transport":{let s=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:s,currentBarStarted:p,tempo:c,timeSigNumerator:u,timeSigDenominator:l,playing:h}}}case"wam-mpe":case"wam-midi":{let s=[0,0,0],p=0;for(;p<3;)s[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:o,data:{bytes:s}}}case"wam-osc":case"wam-sysex":case"wam-info":{let s=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(s);if(p.set(new Uint8Array(this._eventBytes,t,s)),t+=s,n==="wam-info"){let u={instanceId:new TextDecoder().decode(p)};return{type:n,time:o,data:u}}else return{type:n,time:o,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,s=0,p=0;for(;p<n;){let c=t[p],u=this._encode(c),l=u.byteLength,h=0;if(o>=l)l===0?s++:h=this._rb.push(u);else break;o-=h,p++}return p-s}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let s=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,s-4);o=this._rb.pop(p),n-=o;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},Mt=aa,ra=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},re=ra,na=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},ia=na,sa=e=>{let a=globalThis,r=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,u,l=0)=>r(c===0&&u===1?p:(p-c)/(u-c)||0,l),n=(p,c,u,l=0)=>c===0&&u===1?i(p,l):i(p,l)*(u-c)+c,o=(p,c,u)=>p>=c&&p<=u;class s{constructor(c,u={}){let{type:l,label:h,defaultValue:g,minValue:m,maxValue:w,discreteStep:M,exponent:b,choices:f,units:y}=u;l===void 0&&(l="float"),h===void 0&&(h=""),g===void 0&&(g=0),f===void 0&&(f=[]),l==="boolean"||l==="choice"?(M=1,m=0,f.length?w=f.length-1:w=1):(m===void 0&&(m=0),w===void 0&&(w=1),M===void 0&&(M=0),b===void 0&&(b=0),y===void 0&&(y=""));let v=`Param config error | ${c}: `;if(m>=w)throw Error(v.concat("minValue must be less than maxValue"));if(!o(g,m,w))throw Error(v.concat("defaultValue out of range"));if(M%1||M<0)throw Error(v.concat("discreteStep must be a non-negative integer"));if(M>0&&(m%1||w%1||g%1))throw Error(v.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!f.length)throw Error(v.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=h,this.type=l,this.defaultValue=g,this.minValue=m,this.maxValue=w,this.discreteStep=M,this.exponent=b,this.choices=f,this.units=y}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=s)}return s},oa=sa,la=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(o,s,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=o;this._discrete=!!c,this._N=this._discrete?0:s,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===i)return;let{id:s}=this.info,p=t._tableReferences[o];if(p){let c=p.indexOf(s);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let s=[this._N,o].join("_"),p=this._tableKey,{id:c}=this.info;if(s!==p){if(t._tables[s]){let u=t._tableReferences[s];u?u.push(c):t._tableReferences[s]=[c]}else{let u=Math.abs(o);u=Math.pow(3-u,u*(u+2));let l=u===1,h=this._N,g=new Float32Array(h+1);if(l)for(let m=0;m<=h;++m)g[m]=m/h;else for(let m=0;m<=h;++m)g[m]=(m/h)**u;t._tables[s]=g,t._tableReferences[s]=[c]}this._removeTableReference(p),this._skew=o,this._tableKey=s,this._table=t._tables[this._tableKey]}}setStartValue(o,s=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,s?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,s){if(this.done)return;let p=s-o,c=0,u=this._N-this._n;if(this._discrete||!u)c=p;else{if(u<p&&(c=Math.min(p-u,r),s-=c),s>o)if(this._inverted)for(let l=o;l<s;++l){let h=1-this._table[this._N-++this._n];this.values[l]=this._startValue+h*this._deltaValue}else for(let l=o;l<s;++l){let h=this._table[++this._n];this.values[l]=this._startValue+h*this._deltaValue}c>0&&(o=s,s+=c)}c>0&&(this.values.fill(this._endValue,o,s),this._filled+=c),this._currentValue=this.values[s-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},pa=la,ca=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:s,WamParameterInterpolator:p}=t;class c extends r{constructor(l){super();let{groupId:h,moduleId:g,instanceId:m,useSab:w}=l.processorOptions;if(!g)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=g,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!w&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let h=0;for(;h<l.length;)this._eventQueue.push({id:0,event:l[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,h,g){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),w=0;for(;w<m.length;){let{range:M,events:b}=m[w],[f,y]=M,v=0;for(;v<b.length;)this._processEvent(b[v]),v++;this._interpolateParameterValues(f,y),this._process(f,y,l,h,g),w++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let h=this._parameterInfo[l];this._parameterState[l]=new s(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(l){if(l.data.request){let{id:h,request:g,content:m}=l.data,w={id:h,response:g},M=g.split("/"),b=M[0],f=M[1];if(w.content="error",b==="get")if(f==="parameterInfo"){let{parameterIds:y}=m;y.length||(y=Object.keys(this._parameterInfo));let v={},k=0;for(;k<y.length;){let _=y[k];v[_]=this._parameterInfo[_],k++}w.content=v}else if(f==="parameterValues"){let{normalized:y,parameterIds:v}=m;w.content=this._getParameterValues(y,v)}else f==="state"?w.content=this._getState():f==="compensationDelay"&&(w.content=this.getCompensationDelay());else if(b==="set"){if(f==="parameterValues"){let{parameterValues:y}=m;this._setParameterValues(y,!0),delete w.content}else if(f==="state"){let{state:y}=m;this._setState(y),delete w.content}}else if(b==="add"){if(f==="event"){let{event:y}=m;this._eventQueue.push({id:h,event:y}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(b==="remove"){if(f==="events"){let y=this._eventQueue.map(v=>v.id);this.clearEvents(),w.content=y}}else if(b==="connect"){if(f==="events"){let{wamInstanceId:y,output:v}=m;this._connectEvents(y,v),delete w.content}}else if(b==="disconnect"){if(f==="events"){let{wamInstanceId:y,output:v}=m;this._disconnectEvents(y,v),delete w.content}}else if(b==="initialize"){if(f==="processor")this._initialize(),this._initialized=!0,delete w.content;else if(f==="eventSab"){let{mainToAudioEventSab:y,audioToMainEventSab:v}=m;this._audioToMainEventSab=v,this._mainToAudioEventSab=y;let k=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,k),this._eventReader=new o(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete w.content}}this.port.postMessage(w)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,h){let g={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let m=0;for(;m<h.length;){let w=h[m],M=this._parameterState[w];g[w]={id:w,value:l?M.normalizedValue:M.value,normalized:l},m++}return g}_setParameterValues(l,h){let g=Object.keys(l),m=0;for(;m<g.length;)this._setParameterValue(l[g[m]],h),m++}_setParameterValue(l,h){let{id:g,value:m,normalized:w}=l,M=this._parameterState[g];if(!M)return;w?M.normalizedValue=m:M.value=m;let b=this._parameterInterpolators[g];h?b.setEndValue(M.value):b.setStartValue(M.value)}_interpolateParameterValues(l,h){let g=Object.keys(this._parameterInterpolators),m=0;for(;m<g.length;)this._parameterInterpolators[g[m]].process(l,h),m++}_connectEvents(l,h){i.connectEvents(this.groupId,this.instanceId,l,h)}_disconnectEvents(l,h){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,h)}_getProcessingSlices(){let l="add/event",{currentTime:h,sampleRate:g}=a,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((y,v)=>y.event.time-v.event.time),this._eventQueueRequiresSort=!1);let w=0;for(;w<this._eventQueue.length;){let{id:y,event:v}=this._eventQueue[w],k=v.time-h,_=k>0?Math.round(k*g):0;if(_<this._samplesPerQuantum)m[_]?m[_].push(v):m[_]=[v],y?this.port.postMessage({id:y,response:l}):this._eventSabReady?this._eventWriter.write(v):this.port.postMessage({event:v}),this._eventQueue.shift(),w=-1;else break;w++}let M=[],b=Object.keys(m);b[0]!=="0"&&(b.unshift("0"),m[0]=[]);let f=b.length-1;for(w=0;w<b.length;){let y=b[w],v=parseInt(y),k=w<f?parseInt(b[w+1]):this._samplesPerQuantum;M.push({range:[v,k],events:m[y]}),w++}return M}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,h,g,m,w){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},da=ca,ze=Et(),$e=Mt(),St=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await re(r,Et,a),await re(r,Mt,a),await re(r,ta,a),await re(r,ia,a),await re(r,oa,a),await re(r,pa,a),await re(r,da,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),o=!1;new Promise((s,p)=>{this._pendingResponses[n]=s,this._pendingEvents[n]=()=>{o||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(s=>{o=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(s=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:o}=a,s=this._pendingResponses[n];s&&(delete this._pendingResponses[n],s(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=$e.getStorageForEventCapacity(ze,n),this._audioToMainEventSab=$e.getStorageForEventCapacity(ze,n),this._eventWriter=new $e(ze,this._mainToAudioEventSab,o),this._eventReader=new $e(ze,this._audioToMainEventSab,o);let s="initialize/eventSab",p=this._generateMessageId();new Promise((c,u)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:s,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var O=e=>Math.max(0,Math.min(1,e)),j=(e,a,r)=>e<a?a:e>r?r:e;function de(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function ie(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=s=>r===0?s:Math.pow(s,Math.pow(1.5,-r));if(i===0&&t===1)return O(n(a));let o=(a-i)/(t-i||1);return O(n(Number.isFinite(o)?o:0))}function Oe(e,a){let r=O(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=u=>i===0?u:Math.pow(u,Math.pow(1.5,i)),s=t===0&&n===1?o(r):o(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=s;return p>0&&(c=t+Math.round((s-t)/p)*p),j(c,t,n)}function Pt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let s=a.toFixed(o);return s.includes(".")&&(s=s.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${s} ${e.units}`:s}function Nt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function qe(e){let a=document.createElement("span");return a.textContent=e,a}var Le=`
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
`,At={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ve="#FF8800",Dt="#FFB259",Ue="#4ADE80";function ke(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function Tt(e,a,r,i,t){let n=ke(e,a,r,i),o=ke(e,a,r,t),s=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${s} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function ua(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=At[e]||At.obsidian,s=-135+O(t)*270,p=ke(50,50,39.6,s),c=ke(50,50,45.2,s),u=[];for(let l=0;l<=12;l++){let h=-135+270*l/12,g=l%2===0,m=ke(50,50,g?45.5:46.2,h),w=ke(50,50,g?49:48.2,h);u.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${w.x.toFixed(2)}" y2="${w.y.toFixed(2)}" stroke="rgba(210,218,224,${g?.7:.36})" stroke-width="${g?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${i}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${o[0]}"/>
        <stop offset="46%" stop-color="${o[1]}"/>
        <stop offset="100%" stop-color="${o[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${i}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${i}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${ve}"/>
        <stop offset="62%" stop-color="${Dt}"/>
        <stop offset="100%" stop-color="${Ue}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${Tt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${Ue}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Ue}"/>
    </g>
  `,n}var ga="riffbox-studio",ha=3,Ke="kv",He=null;function Wt(){return He||(He=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(ga,ha);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),He)}function ot(e){return`pluginUserPresets:${e}`}function zt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function $t(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let s=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=s,c=1;for(;r.has(p);)c+=1,p=`${s}-${c}`;r.add(p);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:o,createdAt:u,values:zt(n.values)})}return a}function Ot(e){return`riffbox:${ot(e)}`}function at(e){try{let a=window.localStorage.getItem(Ot(e));return a?$t(JSON.parse(a)):[]}catch{return[]}}function Ge(e,a){try{return window.localStorage.setItem(Ot(e),JSON.stringify(a)),!0}catch{return!1}}async function ma(e){let a=await Wt();return a?new Promise(r=>{try{let i=a.transaction(Ke,"readonly").objectStore(Ke).get(ot(e));i.onsuccess=()=>r($t(i.result)),i.onerror=()=>r(at(e))}catch{r(at(e))}}):at(e)}async function ba(e,a){let r=await Wt();return r?new Promise(i=>{try{let t=r.transaction(Ke,"readwrite");t.objectStore(Ke).put(JSON.parse(JSON.stringify(a)),ot(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Ge(e,a)),t.onabort=()=>i(Ge(e,a))}catch{i(Ge(e,a))}}):Ge(e,a)}var Ct=new WeakMap,Ve=null,Vt=0;function fa(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Ve;return a&&!a.node?(a.node=e,Ct.set(e,a),Ve=null,a):Ct.get(e)??null}function Ht(e,a){if(!e)return;let r=fa(e);r&&r.addControl(a)}function wa(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:zt(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function xa(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=wa(r.presets),n=[],o=[],s="__custom",p=!1,c=!1,u="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-arrow pp-wgk-preset-next",g.textContent="\u25B6",g.title="Next preset",g.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let w=document.createElement("select");w.className="pp-wgk-preset-select",w.setAttribute("aria-label","Preset"),w.title="Choose a factory or user preset",m.appendChild(w);let M=document.createElement("button");M.type="button",M.className="pp-wgk-preset-save",M.textContent="+ Save",M.title="Save the current knob positions as a custom preset",M.setAttribute("aria-label","Save current settings as a custom preset"),l.append(h,m,g,M);let b=document.createElement("form");b.className="pp-wgk-preset-form",b.hidden=!0;let f=document.createElement("input");f.type="text",f.className="pp-wgk-preset-input",f.maxLength=32,f.placeholder="Preset name",f.setAttribute("aria-label","New preset name"),f.autocomplete="off",f.spellcheck=!1;let y=document.createElement("button");y.type="submit",y.className="pp-wgk-preset-confirm",y.textContent="Save";let v=document.createElement("button");v.type="button",v.className="pp-wgk-preset-cancel",v.textContent="Cancel",b.append(f,y,v),a.append(l,b);let k=()=>[...t.map((S,E)=>({key:`f:${E}`,kind:"factory",name:S.name,values:S.values})),...n.map(S=>({key:`u:${S.id}`,kind:"user",name:S.name,values:S.values}))],_=()=>{let S=new Set,E=[];for(let C of o)S.has(C.paramId)||(S.add(C.paramId),E.push(C));return E},R=()=>{let S={};for(let E of _()){let C=E.getValue();Number.isFinite(C)&&(S[E.paramId]=C)}return S},V=(S,E)=>Object.prototype.hasOwnProperty.call(S,E.paramId)&&Number.isFinite(S[E.paramId])?S[E.paramId]:E.defaultValue,L=S=>{let E=_();if(E.length===0)return!1;for(let C of E){let N=C.getValue(),D=V(S.values,C);if(!Number.isFinite(N)||Math.abs(N-D)>Math.max(1e-4,Math.abs(D)*5e-4))return!1}return!0},F=()=>{let S=JSON.stringify([t.map(E=>E.name),n.map(E=>[E.id,E.name])]);if(S!==u){u=S,w.innerHTML="";let E=document.createElement("option");E.value="__custom",E.textContent="Custom",E.disabled=!0,w.appendChild(E);let C=document.createElement("optgroup");C.label="Factory Presets",t.forEach((D,$)=>{let ne=document.createElement("option");ne.value=`f:${$}`,ne.textContent=D.name,C.appendChild(ne)}),w.appendChild(C);let N=document.createElement("optgroup");if(N.label="User Saved Presets",n.length===0){let D=document.createElement("option");D.value="__none",D.textContent="No saved presets yet",D.disabled=!0,N.appendChild(D)}else n.forEach(D=>{let $=document.createElement("option");$.value=`u:${D.id}`,$.textContent=D.name,N.appendChild($)});w.appendChild(N)}w.value=s,w.value!==s&&(w.value="__custom")},z=()=>{if(c||p)return;let E=k().find(C=>L(C));s=E?E.key:"__custom",F()},d=(S,E,C)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:S,presetKind:E,values:{...C}}}))}catch{}},B=S=>{c=!0;try{let E=new Map;for(let C of _())E.set(C.paramId,V(S.values,C));for(let C of o){let N=E.get(C.paramId);if(N!==void 0)try{C.apply(N)}catch{}}}finally{c=!1}s=S.key,F(),d(S.name,S.kind,R())},H=S=>{let E=k();if(E.length===0)return;let C=E.findIndex($=>$.key===s),N=C<0?S>0?0:E.length-1:(C+S+E.length)%E.length;B(E[N]);let D=w.value;w.value=D};h.addEventListener("click",()=>H(-1)),g.addEventListener("click",()=>H(1)),w.addEventListener("change",()=>{let S=k().find(E=>E.key===w.value);S?B(S):F()});let J="",ue=()=>{let S=k().find(C=>C.key===s),E=`My Preset ${n.length+1}`;S&&S.name.toLowerCase()!=="init"&&(E=`${S.name} Custom`),n.some(C=>C.name.toLowerCase()===E.toLowerCase())&&(E=`My Preset ${n.length+1}`),J=E,f.value=E,b.hidden=!1,window.setTimeout(()=>{try{f.focus({preventScroll:!0}),f.select()}catch{}},0)},Q=()=>{b.hidden=!0},x=(S,E)=>{M.textContent=S,M.dataset.state=E?"saved":"error",window.setTimeout(()=>{p||(M.textContent="+ Save",delete M.dataset.state)},1300)},P=async()=>{let S=f.value.trim().slice(0,32)||J||`My Preset ${n.length+1}`,E=R(),C=n.find($=>$.name.toLowerCase()===S.toLowerCase()),N="";if(C)C.values=E,C.createdAt=Date.now(),N=`u:${C.id}`;else{Vt+=1;let $=`p${Date.now().toString(36)}${Vt.toString(36)}`;n.push({id:$,name:S,values:E,createdAt:Date.now()}),N=`u:${$}`}let D=await ba(i,n);p||(Q(),s=N,F(),x(D?"Saved":"Save failed",D),d(S,"user",E))};M.addEventListener("click",()=>{if(!b.hidden){Q();return}ue()}),v.addEventListener("click",()=>{Q();try{M.focus({preventScroll:!0})}catch{}}),f.addEventListener("keydown",S=>{S.key==="Escape"&&(S.preventDefault(),Q())}),b.addEventListener("submit",S=>{S.preventDefault(),P()});let I=()=>{window.setTimeout(z,0)};e.addEventListener("pointerup",I),e.addEventListener("keyup",I),e.addEventListener("wheel",()=>window.setTimeout(z,30),{passive:!0});let W={node:null,element:l,addControl:S=>{o.push(S)}};return Ve=W,F(),(async()=>{let S=await ma(i);if(p)return;n=S;let E=k();s.startsWith("u:")&&!E.some(C=>C.key===s)&&(s="__custom"),F(),z()})(),{element:l,destroy:()=>{p=!0,Ve===W&&(Ve=null),e.removeEventListener("pointerup",I),e.removeEventListener("keyup",I)}}}function Gt(e){de("pp-wgk-base",Le);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${u}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),i.appendChild(t),r.appendChild(i),e.subtitle){let u=qe(e.subtitle);u.className="pp-wgk-subtitle",r.appendChild(u)}let s=xa(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:p,presetBar:s.element}}function Ut(e=2,a={}){de("pp-wgk-base",Le);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function Ye(e){de("pp-wgk-base",Le);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var rt=0;function ka(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function va(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function jt(e,a,r,i={}){de("pp-wgk-base",Le),rt+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${rt}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||ve,o=i.size||70,s=i.cap||"obsidian",p=i.pointerColor||(s==="aluminum"||s==="cream"?"#1b2028":Dt),c=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${o}px`),u.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let d=qe(c.toUpperCase());d.className="pp-wgk-knob-label",d.title=c,u.appendChild(d)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let h=ie(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),g=ua(s,n,p,rt,h);l.appendChild(g),u.appendChild(l);let m=null;i.showValue!==!1&&(m=qe(""),m.className="pp-wgk-knob-value",u.appendChild(m));let w=g.querySelector(".pp-wgk-knob-arc"),M=g.querySelector(".pp-wgk-knob-arc-glow"),b=g.querySelector(".pp-wgk-knob-pointer"),f=document.createElement("span");f.className="pp-wgk-knob-aura",f.setAttribute("aria-hidden","true"),l.insertBefore(f,g),e&&Aa(e,u,l,M,w,n);let y=Number(t.minValue),v=Number(t.maxValue),k=Number(t.defaultValue),_=Oe(t,ie(t,Number.isFinite(r)?r:k)),R=()=>{let d=ie(t,_),B=-135+d*270;if(w&&M)if(d>.004){let H=Tt(50,50,41.5,-135,B);w.setAttribute("d",H),M.setAttribute("d",H),w.style.opacity="1",M.style.opacity="0.7"}else w.setAttribute("d",""),M.setAttribute("d","");b&&b.setAttribute("transform",`rotate(${B.toFixed(2)} 50 50)`),m&&(m.textContent=Pt(t,_)),l.setAttribute("aria-valuemin",String(y)),l.setAttribute("aria-valuemax",String(v)),l.setAttribute("aria-valuenow",String(_)),l.setAttribute("aria-valuetext",Pt(t,_))},V=(d,B=!1)=>{if(!Number.isFinite(d))return;let H=Oe(t,ie(t,d));if(!B&&Math.abs(H-_)<1e-12){R();return}_=H,R(),B&&(i.onInput?i.onInput(_):Nt(e,t.id,_),va(u,t.id,_))},L=(d,B=!1)=>V(Oe(t,O(d)),B),F=null;l.addEventListener("pointerdown",d=>{if(!(d.button!==void 0&&d.button!==0)){F={pointerId:d.pointerId,startY:d.clientY,startNorm:ie(t,_)};try{l.setPointerCapture(d.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),d.preventDefault()}}),l.addEventListener("pointermove",d=>{if(!F||F.pointerId!==d.pointerId)return;let B=d.shiftKey?480:150;L(F.startNorm+(F.startY-d.clientY)/B,!0)});let z=d=>{!F||d&&F.pointerId!==d.pointerId||(F=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",z),l.addEventListener("pointercancel",z),l.addEventListener("lostpointercapture",z),l.addEventListener("wheel",d=>{d.preventDefault();let B=ie(t,_),H=(d.deltaY<0?1:-1)*(d.shiftKey?.008:.025);L(B+H,!0)},{passive:!1}),l.addEventListener("dblclick",()=>V(k,!0)),l.addEventListener("keydown",d=>{let B=ie(t,_);if(d.key==="ArrowUp"||d.key==="ArrowRight")B+=d.shiftKey?.1:.02;else if(d.key==="ArrowDown"||d.key==="ArrowLeft")B-=d.shiftKey?.1:.02;else if(d.key==="PageUp")B+=.1;else if(d.key==="PageDown")B-=.1;else if(d.key==="Home")B=0;else if(d.key==="End")B=1;else return;d.preventDefault(),L(B,!0)}),e&&Ht(e,{paramId:t.id,getValue:()=>_,apply:d=>V(d,!0),defaultValue:k}),ka(u,t.id,d=>V(d,!1)),R(),{el:u,info:t,getValue:()=>_,setValue:V,setFromCode:d=>{Number.isFinite(d)&&(_=Oe(t,ie(t,d)),R())}}}function lt(e,a,r={}){de("pp-wgk-base",Le);let i=r.accent||ve,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let o=[],s=j(Math.round(a),0,Math.max(0,e.length-1)),p=j(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),c=()=>{o.forEach((l,h)=>{let g=h===s;l.setAttribute("aria-pressed",String(g)),l.style.borderColor=g?i:"",l.style.background=g?r.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",l.style.color=g?r.variant==="push"?"":"#ffffff":"",l.style.boxShadow=g&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((l,h)=>{let g=document.createElement("button");g.type="button",g.className="pp-wgk-btn",g.title=l,g.setAttribute("aria-label",l);let m=qe(l);m.style.display="block",m.style.overflow="hidden",m.style.textOverflow="ellipsis",m.style.whiteSpace="nowrap",g.appendChild(m),g.addEventListener("click",()=>{s!==h&&(s=h,c(),r.onChange&&r.onChange(s))}),o.push(g),t.appendChild(g)});let u=(l,h=!1)=>{let g=j(Math.round(l),0,Math.max(0,e.length-1));if(g===s){c();return}s=g,c(),h&&r.onChange&&r.onChange(s)};if(r.node&&r.paramId){let l=r.paramId;Ht(r.node,{paramId:l,getValue:()=>s,apply:h=>{let g=j(Math.round(h),0,Math.max(0,e.length-1));u(g,!0),Nt(r.node,l,g)},defaultValue:p})}return c(),{el:t,getIndex:()=>s,setIndex:u}}var ce=32,K=64,Ft=new WeakMap;function ya(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Lt(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?j(i,a,r):a}function It(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ce),wave:new Float32Array(K),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function _a(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function Ea(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of o){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let s=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of s){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=Lt(t),e.meterPeak=Lt(n)}function Ma(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?j((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,_a(e),Ea(e,a);let t=0,n=0,o=0,s=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let b=e.timeFloat,f=0,y=0;for(let k=0;k<b.length;k++){let _=b[k];f+=_*_;let R=_<0?-_:_;R>y&&(y=R)}t=Math.sqrt(f/Math.max(1,b.length)),n=y;let v=Math.max(1,Math.floor(b.length/K));for(let k=0;k<K;k++)r.wave[k]=j(b[Math.min(b.length-1,k*v)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let b=e.timeBytes,f=0,y=0;for(let k=0;k<b.length;k++){let _=(b[k]-128)/128;f+=_*_;let R=_<0?-_:_;R>y&&(y=R)}t=Math.sqrt(f/Math.max(1,b.length)),n=y;let v=Math.max(1,Math.floor(b.length/K));for(let k=0;k<K;k++)r.wave[k]=j(((b[Math.min(b.length-1,k*v)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let b=e.freq.length,f=Math.max(2,Math.floor(b*.06)),y=Math.max(f+1,Math.floor(b*.28)),v=Math.max(y+1,Math.floor(b*.82)),k=(_,R)=>{let V=0,L=Math.min(b,R);for(let F=_;F<L;F++)V+=e.freq[F];return L>_?V/(L-_)/255:0};o=k(1,f),s=k(f,y),p=k(y,v);for(let _=0;_<ce;_++){let R=_/ce,V=(_+1)/ce,L=Math.max(1,Math.floor(1+Math.pow(R,1.8)*(b-2))),F=Math.max(L+1,Math.floor(1+Math.pow(V,1.8)*(b-2))),z=0;for(let d=L;d<Math.min(b,F);d++)z=Math.max(z,e.freq[d]);r.spectrum[_]=Math.pow(z/255,.82)}}}catch{}let u=O(Math.max(t*2.8,e.meterLevel));n=O(Math.max(n*1.35,e.meterPeak,u*.82));let l=u>.014||n>.03;if(!c)for(let b=0;b<ce;b++){let f=l?n*Math.pow(1-b/ce,.8)*(.55+.45*Math.sin(a*.004+b*.7)):0;r.spectrum[b]+=(Math.max(0,f)-r.spectrum[b])*.25}let h=j(i*28,.05,.7),g=j(i*6.5,.02,.25);r.level+=(u-r.level)*(u>r.level?h:g),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(O(o*1.25)-r.bass)*(o>r.bass?.45:.16),r.mid+=(O(s*1.2)-r.mid)*(s>r.mid?.45:.16),r.high+=(O(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let w=O(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));r.transient=w,w>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,w*1.15)),e.springVel+=w*6.5),e.kick*=Math.exp(-i*4.8);let M=l?r.level*.55+r.peak*.65:0;return e.springVel+=(M-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=O(Math.max(e.kick,e.spring*.55)),r}function Sa(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=It(e);return r.triedAnalyser=!0,r}let a=Ft.get(e);return a||(a=It(e),Ft.set(e,a)),a}function Rt(e){let a=Sa(e);return Ma(a,ya())}var Ce=[],Pa=new WeakMap,Bt=new WeakMap,it=new WeakMap,Fe=0,je=0;function Aa(e,a,r,i,t,n){Ce.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),Ia()}function Ca(e){let a=(e||ve).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function nt(e,a){let[r,i,t]=Ca(e);return`rgba(${r},${i},${t},${O(a).toFixed(3)})`}function Va(e,a){if(!e||Bt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(K),new Float32Array(K),new Float32Array(K)],deadFrames:0};a.overlayList.push(n),Bt.set(e,n)}function Fa(e,a,r,i){let t=it.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},it.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Va(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function La(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let o=t.width,s=t.height;n.clearRect(0,0,o,s);let p=r/1e3,c=a.level,u=a.peak,l=Math.min(1.4,a.spring),h=O(c*.62+l*.48+u*.18),g=ve;e.trails.pop();let m=new Float32Array(K);for(let k=0;k<K;k++){let _=a.wave[k]||0,R=Math.sin(p*2.2+k*.36)*.14+Math.sin(p*3.7+k*.91)*.05;m[k]=_*(.35+u*.9+l*.35)+R*(a.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let w=s*.58,M=s*(.04+Math.min(.14,h*.1+u*.055));for(let k=e.trails.length-1;k>=0;k--){let _=e.trails[k],R=(.1+h*.32)*(1-k*.3);n.beginPath();for(let V=0;V<K;V++){let L=V/(K-1)*o,F=w+_[V]*M;V===0?n.moveTo(L,F):n.lineTo(L,F)}n.strokeStyle=nt(g,R),n.lineWidth=Math.max(.7,(.8+h*1.35)*(1-k*.2)*(o/480)),n.lineJoin="round",n.shadowColor=g,n.shadowBlur=4+u*8+l*5,n.stroke()}let b=ce,f=Math.max(1,o*.0035),y=Math.max(1.2,(o-f*(b-1))/b-f),v=s*(.06+Math.min(.2,h*.15+l*.06));for(let k=0;k<b;k++){let _=a.spectrum[k]||0;!a.active&&_<.01&&(_=.05+.05*Math.max(0,Math.sin(p*2.4+k*.55)));let R=Math.pow(O(_),.85)*(.35+h*.75),V=Math.max(1,R*v),L=k*(y+f),F=n.createLinearGradient(0,s,0,s-V);F.addColorStop(0,nt(ve,.08+h*.18)),F.addColorStop(.65,nt(Ue,.2+h*.3)),F.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),n.fillStyle=F,n.shadowColor=g,n.shadowBlur=2+u*5,n.fillRect(L,s-V,y,V)}n.restore()}function st(e){Fe=0;let a=!1;for(let r=Ce.length-1;r>=0;r--){let i=Ce[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Ce.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&Fa(t,i.node,i.accent,e);let n=Rt(i.node),o=O(n.level*.52+n.peak*.42+n.kick*.55),s=j(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),i.stage.style.setProperty("--wgk-spring",s.toFixed(3)),i.stage.classList.toggle("is-hot",o>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=j(.28+n.level*.32+s*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,s*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=s>.15?`drop-shadow(0 0 ${(2+s*6).toFixed(1)}px ${i.accent})`:"")}Ce.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=it.get(i);if(!t)return;let n=Rt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(a=!0,La(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let s=Pa.get(o);if(!s)continue;let p=Number(o.dataset.ppSet||"0");e-p>160&&s.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",O(n.level*.5+n.kick*.7).toFixed(3))}}),a?(je=0,Fe=requestAnimationFrame(st)):(je+=1,je<40&&(Fe=requestAnimationFrame(st)))}function Ia(){typeof requestAnimationFrame=="function"&&(Fe||(je=0,Fe=requestAnimationFrame(st)))}var qt={identifier:"com.riffbox.wam.vintage-space",name:"PocketProd VintageSpace",vendor:"PocketProd.",description:"Modulated FDN algorithmic reverb with Concert Hall, Plate, Chamber and Massive Warp modes, 1970s/1980s/Now color, Decay, Pre-Delay, modulation, EQ and Mix.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","reverb","hall","plate","chamber","fdn","valhalla","ambience"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Ra=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=Math.PI,o=Math.PI*2,s=(M,b,f)=>M<b?b:M>f?f:M,p=8,c=[[1931,2203,2539,2843,3217,3581,3911,4273],[1217,1367,1523,1693,1871,2053,2237,2411],[1559,1747,1901,2111,2333,2557,2777,3011],[2939,3313,3691,4079,4483,4903,5347,5801]],u=[1,1,-1,1,-1,1,-1,-1],l=[1,-1,1,1,-1,-1,1,-1],h=[113,197,337,557],g=M=>{for(let f=1;f<8;f<<=1)for(let y=0;y<8;y+=f<<1)for(let v=0;v<f;v++){let k=M[y+v],_=M[y+v+f];M[y+v]=k+_,M[y+v+f]=k-_}let b=.35355339059327373;for(let f=0;f<8;f++)M[f]*=b},m=(M,b,f,y)=>{let v=b-f;for(;v<0;)v+=y;for(;v>=y;)v-=y;let k=Math.floor(v),_=v-k,R=k+1>=y?0:k+1;return M[k]+(M[R]-M[k])*_};class w extends i{constructor(b){super(b),this._blocks=0}_generateWamParameterInfo(){return{mode:new t("mode",{type:"choice",label:"Mode",defaultValue:0,minValue:0,maxValue:3,choices:["Concert Hall","Plate","Chamber","Massive Warp"]}),color:new t("color",{type:"choice",label:"Color",defaultValue:1,minValue:0,maxValue:2,choices:["1970s","1980s","Now"]}),decay:new t("decay",{type:"float",label:"Decay",defaultValue:.62,minValue:0,maxValue:1,units:""}),preDelay:new t("preDelay",{type:"float",label:"Pre-Delay",defaultValue:25,minValue:0,maxValue:200,units:"ms"}),modRate:new t("modRate",{type:"float",label:"Mod Rate",defaultValue:.35,minValue:0,maxValue:1,units:""}),modDepth:new t("modDepth",{type:"float",label:"Mod Depth",defaultValue:.3,minValue:0,maxValue:1,units:""}),lowCut:new t("lowCut",{type:"float",label:"Low Cut",defaultValue:120,minValue:20,maxValue:1e3,units:"Hz"}),highCut:new t("highCut",{type:"float",label:"High Cut",defaultValue:9e3,minValue:2e3,maxValue:16e3,units:"Hz"}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:.35,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let b=a.sampleRate||48e3;this._sr=b;let f=Math.ceil(6200*(b/48e3))+96;this._maxLine=f,this._bufL=[],this._bufR=[];for(let v=0;v<p;v++)this._bufL.push(new Float32Array(f)),this._bufR.push(new Float32Array(f));this._lineW=new Int32Array(p),this._lpL=new Float32Array(p),this._lpR=new Float32Array(p),this._modPhase=new Float32Array(p);for(let v=0;v<p;v++)this._modPhase[v]=v*.137%1;this._tmpL=new Float32Array(p),this._tmpR=new Float32Array(p),this._outL=new Float32Array(p),this._outR=new Float32Array(p),this._fbGain=new Float32Array(p),this._lineLen=new Float32Array(p);let y=Math.ceil(.25*b)+8;this._preSize=y,this._preL=new Float32Array(y),this._preR=new Float32Array(y),this._preW=0,this._apL=[],this._apR=[];for(let v=0;v<4;v++){let k=Math.max(8,Math.round(h[v]*(b/48e3)));this._apL.push(new Float32Array(k)),this._apR.push(new Float32Array(k))}this._apIdxL=new Int32Array(4),this._apIdxR=new Int32Array(4),this._hpInL=0,this._hpOutL=0,this._hpInR=0,this._hpOutR=0,this._hcL=0,this._hcR=0,this._meterLevel=0,this._blocks=0}_process(b,f,y,v){let k=y[0],_=v[0];if(!_||_.length===0)return;let R=this._parameterInterpolators,V=G=>R[G].values[b],L=this._sr,F=Math.max(0,Math.min(3,Math.round(V("mode")))),z=Math.max(0,Math.min(2,Math.round(V("color")))),d=s(V("decay"),0,1),B=s(V("preDelay"),0,200),H=s(V("modRate"),0,1),J=s(V("modDepth"),0,1),ue=s(V("lowCut"),20,1e3),Q=s(V("highCut"),2e3,16e3),x=s(V("mix"),0,1),P=.35+Math.pow(d,1.5)*(F===3?14:F===1?5:F===2?6:9),I=c[F],W=this._lineLen;for(let G=0;G<p;G++){let xe=s(Math.round(I[G]*(L/48e3)),8,this._maxLine-8);W[G]=xe,this._fbGain[G]=Math.min(.995,Math.pow(10,-3*(xe/L)/Math.max(.1,P)))}let Y=z===0?3200:z===1?6200:10500,S=1-Math.exp(-o*Y/L),E=z===0?1.45:z===1?1.18:1,C=(.05+H*1.7)/L,N=J*(F===3?48:20)*(L/48e3),D=s(Math.round(B*.001*L),0,this._preSize-2),$=Math.exp(-o*ue/L),ne=1-Math.exp(-o*Q/L),ge=!!(k&&k.length>0),se=ge?k[0]:null,Ie=ge&&k.length>1?k[1]:se,Re=_[0],ye=_.length>1?_[1]:null,_e=this._preL,oe=this._preR,he=this._preSize,q=this._preW,me=this._bufL,be=this._bufR,X=this._lineW,T=this._maxLine,Z=this._lpL,fe=this._lpR,Be=this._modPhase,we=this._tmpL,Ee=this._tmpR,Me=this._outL,ct=this._outR,dt=this._fbGain,Kt=this._apL,Yt=this._apR,ut=this._apIdxL,gt=this._apIdxR,Je=this._hpInL,Xe=this._hpOutL,Ze=this._hpInR,et=this._hpOutR,Se=this._hcL,Pe=this._hcR,tt=0,Ne=.55;for(let G=b;G<f;G++){let xe=se?se[G]:0,ht=Ie?Ie[G]:xe,mt=Number.isFinite(xe)?xe:0,bt=Number.isFinite(ht)?ht:0;_e[q]=mt,oe[q]=bt;let De=q-D;De<0&&(De+=he);let Te=_e[De],We=oe[De];q++,q>=he&&(q=0);for(let A=0;A<4;A++){let U=Kt[A],Ae=Yt[A],le=ut[A],ae=gt[A],pe=-Ne*Te+U[le];U[le]=Te+Ne*pe;let yt=-Ne*We+Ae[ae];Ae[ae]=We+Ne*yt,Te=pe,We=yt,ut[A]=le+1>=U.length?0:le+1,gt[A]=ae+1>=Ae.length?0:ae+1}for(let A=0;A<p;A++){let U=Be[A]+C;U>=1&&(U-=1),Be[A]=U;let Ae=Math.sin(o*U)*N,le=s(W[A]+Ae,4,T-4),ae=m(me[A],X[A],le,T),pe=m(be[A],X[A],le,T);Z[A]+=S*(ae-Z[A]),fe[A]+=S*(pe-fe[A]),ae=E>1?Math.tanh(Z[A]*E)/E:Z[A],pe=E>1?Math.tanh(fe[A]*E)/E:fe[A],Me[A]=ae,ct[A]=pe,we[A]=ae,Ee[A]=pe}g(we),g(Ee);let ft=0,wt=0;for(let A=0;A<p;A++){ft+=Me[A],wt+=ct[A];let U=X[A];me[A][U]=we[A]*dt[A]+u[A]*Te*.42,be[A][U]=Ee[A]*dt[A]+l[A]*We*.42,X[A]=U+1>=T?0:U+1}let Qt=ft*.38,Jt=wt*.38;Se+=ne*(Qt-Se),Pe+=ne*(Jt-Pe);let xt=$*(Xe+Se-Je),kt=$*(et+Pe-Ze);Je=Se,Ze=Pe,Xe=xt,et=kt;let ee=mt*(1-x)+xt*x,te=bt*(1-x)+kt*x;ee>1.5?ee=1.5+Math.tanh(ee-1.5)*.1:ee<-1.5&&(ee=-1.5-Math.tanh(-ee-1.5)*.1),te>1.5?te=1.5+Math.tanh(te-1.5)*.1:te<-1.5&&(te=-1.5-Math.tanh(-te-1.5)*.1),Re[G]=Number.isFinite(ee)?ee:0,ye&&(ye[G]=Number.isFinite(te)?te:0);let vt=Math.max(Math.abs(ee),Math.abs(te));vt>tt&&(tt=vt)}if(this._preW=q,this._hpInL=Je,this._hpOutL=Xe,this._hpInR=Ze,this._hpOutR=et,this._hcL=Se,this._hcR=Pe,this._meterLevel=this._meterLevel*.78+Math.min(1,tt)*.22,this._blocks++,this._blocks>=6){this._blocks=0;try{this.port.postMessage({__ppMeter:{level:this._meterLevel,mode:F,color:z}})}catch{}}}}return r.PocketProdVintageSpaceProcessor||(r.PocketProdVintageSpaceProcessor=w,a.registerProcessor(e,w)),w},Qe=class extends St{static async addModules(a,r){await super.addModules(a,r),await re(a.audioWorklet,Ra,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={level:0,mode:0,color:0},this.port.addEventListener("message",r=>{let i=r.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},pt=class extends _t{constructor(a,r){super(a,r),Object.assign(this._descriptor,qt)}async createAudioNode(){await Qe.addModules(this.audioContext,this.moduleId);let a=new Qe(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},i={};try{let[x,P]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=x||{},i=P||{}}catch(x){console.warn("VintageSpace GUI could not read parameters",x)}let t=new Map;for(let x of Object.values(r)){if(!x||typeof x!="object")continue;let P=typeof x.id=="string"&&x.id?x.id:"";P&&t.set(P,{...x,id:P})}let n=x=>{let P=i[x]?.value;return Number.isFinite(P)?P:t.get(x)?.defaultValue??0},o=(x,P)=>{t.get(x)&&Promise.resolve(a.setParameterValues({[x]:{id:x,value:P,normalized:!1}})).catch(()=>{})},s=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0)),p=["Concert Hall","Plate","Chamber","Massive Warp"],c=["1970s","1980s","Now"],u=Math.max(0,Math.min(3,Math.round(n("mode")))),l=Math.max(0,Math.min(2,Math.round(n("color")))),h=Gt({title:"VintageSpace",subtitle:"ALGORITHMIC REVERB",tagline:"Minimalist flat-vector cobalt and amber reverb space with modern macro control.",accent:"#fbbf24",variant:"obsidian",screws:!1,presetId:qt.identifier,presets:[{name:"Emo Rap Plate",values:{mode:1,color:2,decay:.52,preDelay:22,modRate:.28,modDepth:.22,lowCut:160,highCut:11e3,mix:.32}},{name:"Lush Ad-Lib Hall",values:{mode:0,color:1,decay:.82,preDelay:40,modRate:.15,modDepth:.35,lowCut:120,highCut:1e4,mix:.45}},{name:"Concert Hall",values:{mode:0,color:2,decay:.72,preDelay:28,modRate:.2,modDepth:.25,lowCut:90,highCut:12e3,mix:.4}},{name:"Vocal Plate",values:{mode:1,color:2,decay:.55,preDelay:18,modRate:.3,modDepth:.2,lowCut:180,highCut:12e3,mix:.3}},{name:"Tight Chamber",values:{mode:2,color:1,decay:.38,preDelay:8,modRate:.4,modDepth:.18,lowCut:150,highCut:8e3,mix:.28}},{name:"Massive Warp",values:{mode:3,color:0,decay:.9,preDelay:70,modRate:.5,modDepth:.65,lowCut:220,highCut:6200,mix:.5}},{name:"Tape Plate 79",values:{mode:1,color:0,decay:.7,preDelay:45,modRate:.18,modDepth:.5,lowCut:140,highCut:5200,mix:.42}},{name:"Dark Hall",values:{mode:0,color:0,decay:.8,preDelay:32,modRate:.16,modDepth:.4,lowCut:200,highCut:4200,mix:.38}}]}),g=h.root,m=h.body;g.style.background="linear-gradient(155deg, #102a63 0%, #0a1b3f 54%, #0c2352 100%)",g.style.border="1px solid rgba(96,165,250,0.34)",g.style.borderRadius="18px",g.style.boxShadow="0 12px 26px rgba(0,8,24,0.4)",g.style.setProperty("--wgk-ink","#f8fbff"),g.style.setProperty("--wgk-ink-soft","#9bb8e6"),g.style.setProperty("--wgk-line","rgba(147,197,253,0.24)"),g.style.setProperty("--wgk-inset","rgba(4,16,42,0.42)"),g.style.setProperty("--wgk-value-bg","rgba(4,15,38,0.86)"),de("pp-vs-style",`.pp-vs::before{display:none !important;}
.pp-vs .pp-wgk-tagline{color:#9bb8e6;}
.pp-vs .pp-wgk-title{letter-spacing:0.06em;}
.pp-vs .pp-wgk-subtitle{color:#fbbf24;}
.pp-vs-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(147,197,253,0.28);background:#081836;box-shadow:none;}
.pp-vs-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,191,36,0.3);background:rgba(5,17,42,0.62);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-vs-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#f8fbff;letter-spacing:0.03em;}
.pp-vs-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#fbbf24;letter-spacing:0.05em;}
@media (max-width:350px){.pp-vs .pp-wgk-title-wrap{flex-basis:100%;}.pp-vs .pp-wgk-subtitle{text-align:left;}}`),g.classList.add("pp-vs");let w=document.createElement("div");w.className="pp-vs-strip";let M=document.createElement("span"),b=document.createElement("span");w.append(M,b),m.appendChild(w);let f=document.createElement("canvas");f.width=480,f.height=180,f.className="pp-vs-canvas",f.setAttribute("aria-label","VintageSpace flat-vector cobalt and amber reverb visualizer"),m.appendChild(f),m.appendChild(Ye("Space"));let y=lt(p,u,{node:a,paramId:"mode",defaultIndex:0,accent:"#fbbf24",variant:"pill",columns:2,ariaLabel:"Reverb mode",onChange:x=>{u=x,o("mode",x),F()}});m.appendChild(y.el),m.appendChild(Ye("Color"));let v=lt(c,l,{node:a,paramId:"color",defaultIndex:1,accent:"#60a5fa",variant:"pill",columns:3,ariaLabel:"Reverb color",onChange:x=>{l=x,o("color",x),F()}});m.appendChild(v.el),t.get("decay")&&(t.get("decay").format=x=>`${Math.round(x*100)}%`),t.get("preDelay")&&(t.get("preDelay").format=x=>`${Math.round(x)} ms`),t.get("modRate")&&(t.get("modRate").format=x=>`${Math.round(x*100)}%`),t.get("modDepth")&&(t.get("modDepth").format=x=>`${Math.round(x*100)}%`),t.get("lowCut")&&(t.get("lowCut").format=x=>`${Math.round(x)} Hz`),t.get("highCut")&&(t.get("highCut").format=x=>x>=1e3?`${(x/1e3).toFixed(1)} kHz`:`${Math.round(x)} Hz`),t.get("mix")&&(t.get("mix").format=x=>`${Math.round(x*100)}%`),m.appendChild(Ye("Macro"));let k=Ut(3,{gap:"6px 8px",narrowCols:2}),_=new Map,R=[],V=(x,P,I)=>{let W=t.get(x);if(!W)return;let Y=jt(a,W,n(x),{accent:I,size:54,cap:"obsidian",label:P});_.set(x,Y),R.push({id:x,knob:Y}),k.appendChild(Y.el)};V("decay","Decay","#fbbf24"),V("preDelay","Pre-Delay","#60a5fa"),V("modRate","Mod Rate","#fbbf24"),V("modDepth","Mod Depth","#60a5fa"),V("lowCut","Low Cut","#93c5fd"),V("highCut","High Cut","#fbbf24"),V("mix","Mix","#f8fbff"),m.appendChild(k);let L=(x,P)=>{let I=_.get(x);return I&&Number.isFinite(I.getValue())?I.getValue():n(x)||P},F=()=>{let x=s(L("decay",.62)),P=Math.max(0,Math.min(200,L("preDelay",25))),I=s(L("mix",.35));M.textContent=`${p[u].toUpperCase()} \xB7 ${c[l]} \xB7 DECAY ${Math.round(x*100)}%`,b.textContent=`PRE ${Math.round(P)} ms \xB7 MIX ${Math.round(I*100)}%`};F();let z=x=>{let P=x&&x.detail&&x.detail.data;if(!P||!P.id)return;let I=t.get(P.id);if(!I)return;let W=Number(P.value);if(Number.isFinite(W)){P.normalized&&(W=I.minValue+W*(I.maxValue-I.minValue));for(let Y of R)Y.id===P.id&&Y.knob.setFromCode(W);P.id==="mode"?(u=Math.max(0,Math.min(3,Math.round(W))),y.setIndex(u)):P.id==="color"&&(l=Math.max(0,Math.min(2,Math.round(W))),v.setIndex(l)),F()}};a.addEventListener("wam-automation",z);let d=f.getContext("2d"),B=0,H=!0,J=0,ue=x=>{let P=Math.log10(20),I=Math.log10(16e3);return(Math.log10(x)-P)/(I-P)},Q=()=>{if(!H)return;J+=.016;let x=f.width,P=f.height;if(!d){B=requestAnimationFrame(Q);return}d.clearRect(0,0,x,P);let I=l===0?{bg:"#0b1733",deep:"#122b59",mid:"#1b417c",amber:"#e9a23b",amberSoft:"#f3c26b",ice:"#a8c7ef"}:l===1?{bg:"#081a3a",deep:"#103165",mid:"#1a4788",amber:"#f5a623",amberSoft:"#fbcb70",ice:"#7fb5f5"}:{bg:"#071a36",deep:"#0f3260",mid:"#18487b",amber:"#ffb52e",amberSoft:"#ffe0a3",ice:"#b7dcff"};d.fillStyle=I.bg,d.fillRect(0,0,x,P);let W=s(L("decay",.62)),Y=Math.max(0,Math.min(200,L("preDelay",25))),S=s(L("modRate",.35)),E=s(L("modDepth",.3)),C=Math.max(20,Math.min(1e3,L("lowCut",120))),N=Math.max(2e3,Math.min(16e3,L("highCut",9e3))),D=s(L("mix",.35)),$=typeof a.getMeterState=="function"?a.getMeterState():{level:0,mode:u,color:l},ne=s($.level);if(d.fillStyle=I.deep,d.fillRect(0,P*.62,x,P*.38),d.fillStyle=I.mid,u===0)d.beginPath(),d.arc(x*.5,P*.92,x*.34,Math.PI,Math.PI*2),d.fill();else if(u===1)for(let T=0;T<6;T++){let Z=x/9;d.fillRect(x*.14+T*(x/7),0,Z,P)}else if(u===2)d.fillRect(x*.12,P*.5,x*.76,P*.4);else for(let T=0;T<5;T++)d.save(),d.translate(x*.5,P*.5),d.rotate(-.42+T*.21),d.fillRect(-x,-4-T*9,x*2,4+T*3),d.restore();let ge=x*.33,se=P*.52,Ie=Math.min(x*.28,P*.38);d.fillStyle=I.amber,d.beginPath(),d.arc(ge,se,15+W*6,0,Math.PI*2),d.fill();let Re=5+Math.round(W*5);for(let T=0;T<Re;T++){let Z=(T+.5+J*(.12+S*.3)%1)/Re,fe=24+Z*Ie*(1.12+W*.4),Be=Math.max(.06,(1-Z)*(.4+W*.45)*(.72+D*.28));d.strokeStyle=T%2===0?I.amberSoft:I.ice,d.globalAlpha=Be,d.lineWidth=T%3===0?2.2:1.2,d.beginPath();let we=Math.sin(J*(.6+S*2.2)+T*.8)*E*5,Ee=.35+D*.45,Me=-.4+T*.35+we*.02;d.arc(ge,se,Math.max(4,fe+we),Me,Me+Math.PI*2-Ee),d.stroke()}d.globalAlpha=1;let ye=J*(.6+S*2.6),_e=24+E*14;d.fillStyle=I.amberSoft,d.beginPath(),d.arc(ge+Math.cos(ye)*_e,se+Math.sin(ye)*_e,2.6,0,Math.PI*2),d.fill();let oe=x*.56,he=x*.38,q=P-30;d.fillStyle="rgba(3,12,30,0.72)",d.fillRect(oe,q,he,10);let me=oe+ue(C)*he,be=oe+ue(N)*he;d.fillStyle=I.amber,d.fillRect(Math.min(me,be),q,Math.max(2,Math.abs(be-me)),10),d.fillStyle=I.ice,d.fillRect(me-1.1,q-3,2.2,16),d.fillRect(be-1.1,q-3,2.2,16);let X=oe+Y/200*34;d.strokeStyle=I.amberSoft,d.lineWidth=1.4,d.beginPath(),d.moveTo(X,26),d.lineTo(X,44),d.stroke(),d.fillStyle=I.amberSoft,d.fillRect(X-2.5,26,5,4),d.font='700 6.5px "JetBrains Mono", ui-monospace, monospace',d.textAlign="left",d.textBaseline="top",d.fillStyle=I.ice,d.fillText("PRE",X+5,29),d.font='700 10px "JetBrains Mono", ui-monospace, monospace',d.textAlign="left",d.textBaseline="top",d.fillStyle="#f8fbff",d.fillText(`${p[u].toUpperCase()} \xB7 ${c[l]}`,16,12),d.textAlign="right",d.fillStyle=I.amberSoft,d.fillText(`DECAY ${Math.round(W*100)}%`,x-16,12),d.font='700 8px "JetBrains Mono", ui-monospace, monospace',d.textBaseline="bottom",d.textAlign="left",d.fillStyle="rgba(168,199,239,0.82)",d.fillText(`LOW ${Math.round(C)} Hz \xB7 HIGH ${N>=1e3?`${(N/1e3).toFixed(1)} kHz`:`${Math.round(N)} Hz`}`,16,P-9),d.textAlign="right",d.fillStyle="rgba(243,194,107,0.8)",d.fillText(`LEVEL ${Math.round(ne*100)}%`,x-16,P-9),B=requestAnimationFrame(Q)};return B=requestAnimationFrame(Q),g.disconnectGui=()=>{H=!1,cancelAnimationFrame(B),a.removeEventListener("wam-automation",z)},g}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{pt as default};
