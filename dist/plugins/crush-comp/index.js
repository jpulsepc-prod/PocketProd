var St=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},rt=St,At=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),p=Math.min(this._storageCapacity()-s,o),c=o-p;return this._copy(t,0,this.storage,s,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),p=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let c=Math.min(this._storageCapacity()-n,p),u=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,u)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,p){for(let c=0;c<p;c++)s[o+c]=t[n+c]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},nt=At,Pt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*o;return t.getStorageForCapacity(p,s)}constructor(t,n,s,o,p=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=r.DefaultArrayCapacity:p=Math.max(p,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},Vt=Pt;var Ct=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,u)=>{let l=0;switch(c){case"wam-automation":l=r.WamAutomationEventBytes;break;case"wam-transport":l=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":l=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":l=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=l,this._encodeEventType[c]=u,this._decodeEventType[u]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,u=this._encodeParameterId[c.id],{value:l,normalized:h}=c;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{currentBar:u,currentBarStarted:l,tempo:h,timeSigNumerator:f,timeSigDenominator:m,playing:g}=c;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,l),n+=8,this._eventBytesView.setFloat64(n,h),n+=8,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,o);let{data:c}=t,{bytes:u}=c,l=0;for(;l<3;)this._eventBytesView.setUint8(n,u[l]),n+=1,l++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:f}=t;p=new TextEncoder().encode(f.instanceId)}else{let{data:f}=t;p=f.bytes}let c=p.length,u=this._eventSizeBytes[s];n=this._writeHeader(u+c,s,o),this._eventBytesView.setUint32(n,c),n+=4;let l=n+c;l>this._eventBytesAvailable&&console.error(`Event requires ${l} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let u=this._decodeParameterId[o];return{type:n,time:s,data:{id:u,value:p,normalized:c}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let l=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:p,tempo:c,timeSigNumerator:u,timeSigDenominator:l,playing:h}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],p=0;for(;p<3;)o[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(o);if(p.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let u={instanceId:new TextDecoder().decode(p)};return{type:n,time:s,data:u}}else return{type:n,time:s,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,p=0;for(;p<n;){let c=t[p],u=this._encode(c),l=u.byteLength,h=0;if(s>=l)l===0?o++:h=this._rb.push(u);else break;s-=h,p++}return p-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(p),n-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},it=Ct,Ft=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},he=Ft,It=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},Bt=It,Lt=e=>{let a=globalThis,r=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,u,l=0)=>r(c===0&&u===1?p:(p-c)/(u-c)||0,l),n=(p,c,u,l=0)=>c===0&&u===1?i(p,l):i(p,l)*(u-c)+c,s=(p,c,u)=>p>=c&&p<=u;class o{constructor(c,u={}){let{type:l,label:h,defaultValue:f,minValue:m,maxValue:g,discreteStep:S,exponent:b,choices:w,units:k}=u;l===void 0&&(l="float"),h===void 0&&(h=""),f===void 0&&(f=0),w===void 0&&(w=[]),l==="boolean"||l==="choice"?(S=1,m=0,w.length?g=w.length-1:g=1):(m===void 0&&(m=0),g===void 0&&(g=1),S===void 0&&(S=0),b===void 0&&(b=0),k===void 0&&(k=""));let E=`Param config error | ${c}: `;if(m>=g)throw Error(E.concat("minValue must be less than maxValue"));if(!s(f,m,g))throw Error(E.concat("defaultValue out of range"));if(S%1||S<0)throw Error(E.concat("discreteStep must be a non-negative integer"));if(S>0&&(m%1||g%1||f%1))throw Error(E.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(l==="choice"&&!w.length)throw Error(E.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=h,this.type=l,this.defaultValue=f,this.minValue=m,this.maxValue=g,this.discreteStep=S,this.exponent=b,this.choices=w,this.units=k}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=o)}return o},Nt=Lt,Rt=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,p=t._tableReferences[s];if(p){let c=p.indexOf(o);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),p=this._tableKey,{id:c}=this.info;if(o!==p){if(t._tables[o]){let u=t._tableReferences[o];u?u.push(c):t._tableReferences[o]=[c]}else{let u=Math.abs(s);u=Math.pow(3-u,u*(u+2));let l=u===1,h=this._N,f=new Float32Array(h+1);if(l)for(let m=0;m<=h;++m)f[m]=m/h;else for(let m=0;m<=h;++m)f[m]=(m/h)**u;t._tables[o]=f,t._tableReferences[o]=[c]}this._removeTableReference(p),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let p=o-s,c=0,u=this._N-this._n;if(this._discrete||!u)c=p;else{if(u<p&&(c=Math.min(p-u,r),o-=c),o>s)if(this._inverted)for(let l=s;l<o;++l){let h=1-this._table[this._N-++this._n];this.values[l]=this._startValue+h*this._deltaValue}else for(let l=s;l<o;++l){let h=this._table[++this._n];this.values[l]=this._startValue+h*this._deltaValue}c>0&&(s=o,o+=c)}c>0&&(this.values.fill(this._endValue,s,o),this._filled+=c),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Tt=Rt,Dt=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:p}=t;class c extends r{constructor(l){super();let{groupId:h,moduleId:f,instanceId:m,useSab:g}=l.processorOptions;if(!f)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=f,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!g&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...l){let h=0;for(;h<l.length;)this._eventQueue.push({id:0,event:l[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...l){i.emitEvents(this,...l)}clearEvents(){this._eventQueue=[]}process(l,h,f){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),g=0;for(;g<m.length;){let{range:S,events:b}=m[g],[w,k]=S,E=0;for(;E<b.length;)this._processEvent(b[E]),E++;this._interpolateParameterValues(w,k),this._process(w,k,l,h,f),g++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(l=>{let h=this._parameterInfo[l];this._parameterState[l]=new o(this._parameterInfo[l]),this._parameterInterpolators[l]=new p(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(l){if(l.data.request){let{id:h,request:f,content:m}=l.data,g={id:h,response:f},S=f.split("/"),b=S[0],w=S[1];if(g.content="error",b==="get")if(w==="parameterInfo"){let{parameterIds:k}=m;k.length||(k=Object.keys(this._parameterInfo));let E={},x=0;for(;x<k.length;){let v=k[x];E[v]=this._parameterInfo[v],x++}g.content=E}else if(w==="parameterValues"){let{normalized:k,parameterIds:E}=m;g.content=this._getParameterValues(k,E)}else w==="state"?g.content=this._getState():w==="compensationDelay"&&(g.content=this.getCompensationDelay());else if(b==="set"){if(w==="parameterValues"){let{parameterValues:k}=m;this._setParameterValues(k,!0),delete g.content}else if(w==="state"){let{state:k}=m;this._setState(k),delete g.content}}else if(b==="add"){if(w==="event"){let{event:k}=m;this._eventQueue.push({id:h,event:k}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(b==="remove"){if(w==="events"){let k=this._eventQueue.map(E=>E.id);this.clearEvents(),g.content=k}}else if(b==="connect"){if(w==="events"){let{wamInstanceId:k,output:E}=m;this._connectEvents(k,E),delete g.content}}else if(b==="disconnect"){if(w==="events"){let{wamInstanceId:k,output:E}=m;this._disconnectEvents(k,E),delete g.content}}else if(b==="initialize"){if(w==="processor")this._initialize(),this._initialized=!0,delete g.content;else if(w==="eventSab"){let{mainToAudioEventSab:k,audioToMainEventSab:E}=m;this._audioToMainEventSab=E,this._mainToAudioEventSab=k;let x=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,x),this._eventReader=new s(n,this._mainToAudioEventSab,x),this._eventSabReady=!0,delete g.content}}this.port.postMessage(g)}else l.data.destroy&&this.destroy()}_onTransport(l){console.error("_onTransport not implemented!")}_onMidi(l){console.error("_onMidi not implemented!")}_onSysex(l){console.error("_onMidi not implemented!")}_onMpe(l){console.error("_onMpe not implemented!")}_onOsc(l){console.error("_onOsc not implemented!")}_setState(l){l.parameterValues&&this._setParameterValues(l.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(l,h){let f={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let m=0;for(;m<h.length;){let g=h[m],S=this._parameterState[g];f[g]={id:g,value:l?S.normalizedValue:S.value,normalized:l},m++}return f}_setParameterValues(l,h){let f=Object.keys(l),m=0;for(;m<f.length;)this._setParameterValue(l[f[m]],h),m++}_setParameterValue(l,h){let{id:f,value:m,normalized:g}=l,S=this._parameterState[f];if(!S)return;g?S.normalizedValue=m:S.value=m;let b=this._parameterInterpolators[f];h?b.setEndValue(S.value):b.setStartValue(S.value)}_interpolateParameterValues(l,h){let f=Object.keys(this._parameterInterpolators),m=0;for(;m<f.length;)this._parameterInterpolators[f[m]].process(l,h),m++}_connectEvents(l,h){i.connectEvents(this.groupId,this.instanceId,l,h)}_disconnectEvents(l,h){if(typeof l>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,l,h)}_getProcessingSlices(){let l="add/event",{currentTime:h,sampleRate:f}=a,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((k,E)=>k.event.time-E.event.time),this._eventQueueRequiresSort=!1);let g=0;for(;g<this._eventQueue.length;){let{id:k,event:E}=this._eventQueue[g],x=E.time-h,v=x>0?Math.round(x*f):0;if(v<this._samplesPerQuantum)m[v]?m[v].push(E):m[v]=[E],k?this.port.postMessage({id:k,response:l}):this._eventSabReady?this._eventWriter.write(E):this.port.postMessage({event:E}),this._eventQueue.shift(),g=-1;else break;g++}let S=[],b=Object.keys(m);b[0]!=="0"&&(b.unshift("0"),m[0]=[]);let w=b.length-1;for(g=0;g<b.length;){let k=b[g],E=parseInt(k),x=g<w?parseInt(b[g+1]):this._samplesPerQuantum;S.push({range:[E,x],events:m[k]}),g++}return S}_processEvent(l){switch(l.type){case"wam-automation":this._setParameterValue(l.data,!0);break;case"wam-transport":this._onTransport(l.data);break;case"wam-midi":this._onMidi(l.data);break;case"wam-sysex":this._onSysex(l.data);break;case"wam-mpe":this._onMpe(l.data);break;case"wam-osc":this._onOsc(l.data);break;default:break}}_process(l,h,f,m,g){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Wt=Dt,Be=nt(),Le=it(),st=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await he(r,nt,a),await he(r,it,a),await he(r,Vt,a),await he(r,Bt,a),await he(r,Nt,a),await he(r,Tt,a),await he(r,Wt,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,p)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=Le.getStorageForEventCapacity(Be,n),this._audioToMainEventSab=Le.getStorageForEventCapacity(Be,n),this._eventWriter=new Le(Be,this._mainToAudioEventSab,s),this._eventReader=new Le(Be,this._audioToMainEventSab,s);let o="initialize/eventSab",p=this._generateMessageId();new Promise((c,u)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(l=>{this._onEvent(l)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var q=e=>Math.max(0,Math.min(1,e)),me=(e,a,r)=>e<a?a:e>r?r:e;function Se(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function we(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(i===0&&t===1)return q(n(a));let s=(a-i)/(t-i||1);return q(n(Number.isFinite(s)?s:0))}function Ne(e,a){let r=q(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=u=>i===0?u:Math.pow(u,Math.pow(1.5,i)),o=t===0&&n===1?s(r):s(r)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=o;return p>0&&(c=t+Math.round((o-t)/p)*p),me(c,t,n)}function ot(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=a.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function zt(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Je(e){let a=document.createElement("span");return a.textContent=e,a}var Ge=`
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
`,lt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Ce="#FF8800",bt="#FFB259",De="#4ADE80";function Me(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function ft(e,a,r,i,t){let n=Me(e,a,r,i),s=Me(e,a,r,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Gt(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=lt[e]||lt.obsidian,o=-135+q(t)*270,p=Me(50,50,39.6,o),c=Me(50,50,45.2,o),u=[];for(let l=0;l<=12;l++){let h=-135+270*l/12,f=l%2===0,m=Me(50,50,f?45.5:46.2,h),g=Me(50,50,f?49:48.2,h);u.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${g.x.toFixed(2)}" y2="${g.y.toFixed(2)}" stroke="rgba(210,218,224,${f?.7:.36})" stroke-width="${f?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
    <defs>
      <radialGradient id="wgk-body-${i}" cx="34%" cy="28%" r="78%">
        <stop offset="0%" stop-color="${s[0]}"/>
        <stop offset="46%" stop-color="${s[1]}"/>
        <stop offset="100%" stop-color="${s[2]}"/>
      </radialGradient>
      <filter id="wgk-glow-${i}" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="wgk-arc-${i}" x1="10%" y1="90%" x2="90%" y2="10%">
        <stop offset="0%" stop-color="${Ce}"/>
        <stop offset="62%" stop-color="${bt}"/>
        <stop offset="100%" stop-color="${De}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${ft(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${De}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${De}"/>
    </g>
  `,n}var $t="riffbox-studio",Ht=3,ze="kv",Re=null;function wt(){return Re||(Re=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open($t,Ht);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),Re)}function et(e){return`pluginUserPresets:${e}`}function xt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function kt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=o,c=1;for(;r.has(p);)c+=1,p=`${o}-${c}`;r.add(p);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:p,name:s,createdAt:u,values:xt(n.values)})}return a}function vt(e){return`riffbox:${et(e)}`}function Ke(e){try{let a=window.localStorage.getItem(vt(e));return a?kt(JSON.parse(a)):[]}catch{return[]}}function Te(e,a){try{return window.localStorage.setItem(vt(e),JSON.stringify(a)),!0}catch{return!1}}async function Ot(e){let a=await wt();return a?new Promise(r=>{try{let i=a.transaction(ze,"readonly").objectStore(ze).get(et(e));i.onsuccess=()=>r(kt(i.result)),i.onerror=()=>r(Ke(e))}catch{r(Ke(e))}}):Ke(e)}async function Ut(e,a){let r=await wt();return r?new Promise(i=>{try{let t=r.transaction(ze,"readwrite");t.objectStore(ze).put(JSON.parse(JSON.stringify(a)),et(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Te(e,a)),t.onabort=()=>i(Te(e,a))}catch{i(Te(e,a))}}):Te(e,a)}var pt=new WeakMap,Pe=null,ct=0;function qt(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Pe;return a&&!a.node?(a.node=e,pt.set(e,a),Pe=null,a):pt.get(e)??null}function jt(e,a){if(!e)return;let r=qt(e);r&&r.addControl(a)}function Kt(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:xt(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function Qt(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Kt(r.presets),n=[],s=[],o="__custom",p=!1,c=!1,u="",l=document.createElement("div");l.className="pp-wgk-presetbar",l.setAttribute("role","group"),l.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let f=document.createElement("button");f.type="button",f.className="pp-wgk-preset-arrow pp-wgk-preset-next",f.textContent="\u25B6",f.title="Next preset",f.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let g=document.createElement("select");g.className="pp-wgk-preset-select",g.setAttribute("aria-label","Preset"),g.title="Choose a factory or user preset",m.appendChild(g);let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-save",S.textContent="+ Save",S.title="Save the current knob positions as a custom preset",S.setAttribute("aria-label","Save current settings as a custom preset"),l.append(h,m,f,S);let b=document.createElement("form");b.className="pp-wgk-preset-form",b.hidden=!0;let w=document.createElement("input");w.type="text",w.className="pp-wgk-preset-input",w.maxLength=32,w.placeholder="Preset name",w.setAttribute("aria-label","New preset name"),w.autocomplete="off",w.spellcheck=!1;let k=document.createElement("button");k.type="submit",k.className="pp-wgk-preset-confirm",k.textContent="Save";let E=document.createElement("button");E.type="button",E.className="pp-wgk-preset-cancel",E.textContent="Cancel",b.append(w,k,E),a.append(l,b);let x=()=>[...t.map((M,y)=>({key:`f:${y}`,kind:"factory",name:M.name,values:M.values})),...n.map(M=>({key:`u:${M.id}`,kind:"user",name:M.name,values:M.values}))],v=()=>{let M=new Set,y=[];for(let V of s)M.has(V.paramId)||(M.add(V.paramId),y.push(V));return y},d=()=>{let M={};for(let y of v()){let V=y.getValue();Number.isFinite(V)&&(M[y.paramId]=V)}return M},L=(M,y)=>Object.prototype.hasOwnProperty.call(M,y.paramId)&&Number.isFinite(M[y.paramId])?M[y.paramId]:y.defaultValue,W=M=>{let y=v();if(y.length===0)return!1;for(let V of y){let P=V.getValue(),R=L(M.values,V);if(!Number.isFinite(P)||Math.abs(P-R)>Math.max(1e-4,Math.abs(R)*5e-4))return!1}return!0},C=()=>{let M=JSON.stringify([t.map(y=>y.name),n.map(y=>[y.id,y.name])]);if(M!==u){u=M,g.innerHTML="";let y=document.createElement("option");y.value="__custom",y.textContent="Custom",y.disabled=!0,g.appendChild(y);let V=document.createElement("optgroup");V.label="Factory Presets",t.forEach((R,H)=>{let ee=document.createElement("option");ee.value=`f:${H}`,ee.textContent=R.name,V.appendChild(ee)}),g.appendChild(V);let P=document.createElement("optgroup");if(P.label="User Saved Presets",n.length===0){let R=document.createElement("option");R.value="__none",R.textContent="No saved presets yet",R.disabled=!0,P.appendChild(R)}else n.forEach(R=>{let H=document.createElement("option");H.value=`u:${R.id}`,H.textContent=R.name,P.appendChild(H)});g.appendChild(P)}g.value=o,g.value!==o&&(g.value="__custom")},G=()=>{if(c||p)return;let y=x().find(V=>W(V));o=y?y.key:"__custom",C()},_=(M,y,V)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:M,presetKind:y,values:{...V}}}))}catch{}},N=M=>{c=!0;try{let y=new Map;for(let V of v())y.set(V.paramId,L(M.values,V));for(let V of s){let P=y.get(V.paramId);if(P!==void 0)try{V.apply(P)}catch{}}}finally{c=!1}o=M.key,C(),_(M.name,M.kind,d())},Q=M=>{let y=x();if(y.length===0)return;let V=y.findIndex(H=>H.key===o),P=V<0?M>0?0:y.length-1:(V+M+y.length)%y.length;N(y[P]);let R=g.value;g.value=R};h.addEventListener("click",()=>Q(-1)),f.addEventListener("click",()=>Q(1)),g.addEventListener("change",()=>{let M=x().find(y=>y.key===g.value);M?N(M):C()});let Y="",be=()=>{let M=x().find(V=>V.key===o),y=`My Preset ${n.length+1}`;M&&M.name.toLowerCase()!=="init"&&(y=`${M.name} Custom`),n.some(V=>V.name.toLowerCase()===y.toLowerCase())&&(y=`My Preset ${n.length+1}`),Y=y,w.value=y,b.hidden=!1,window.setTimeout(()=>{try{w.focus({preventScroll:!0}),w.select()}catch{}},0)},A=()=>{b.hidden=!0},I=(M,y)=>{S.textContent=M,S.dataset.state=y?"saved":"error",window.setTimeout(()=>{p||(S.textContent="+ Save",delete S.dataset.state)},1300)},T=async()=>{let M=w.value.trim().slice(0,32)||Y||`My Preset ${n.length+1}`,y=d(),V=n.find(H=>H.name.toLowerCase()===M.toLowerCase()),P="";if(V)V.values=y,V.createdAt=Date.now(),P=`u:${V.id}`;else{ct+=1;let H=`p${Date.now().toString(36)}${ct.toString(36)}`;n.push({id:H,name:M,values:y,createdAt:Date.now()}),P=`u:${H}`}let R=await Ut(i,n);p||(A(),o=P,C(),I(R?"Saved":"Save failed",R),_(M,"user",y))};S.addEventListener("click",()=>{if(!b.hidden){A();return}be()}),E.addEventListener("click",()=>{A();try{S.focus({preventScroll:!0})}catch{}}),w.addEventListener("keydown",M=>{M.key==="Escape"&&(M.preventDefault(),A())}),b.addEventListener("submit",M=>{M.preventDefault(),T()});let $=()=>{window.setTimeout(G,0)};e.addEventListener("pointerup",$),e.addEventListener("keyup",$),e.addEventListener("wheel",()=>window.setTimeout(G,30),{passive:!0});let j={node:null,element:l,addControl:M=>{s.push(M)}};return Pe=j,C(),(async()=>{let M=await Ot(i);if(p)return;n=M;let y=x();o.startsWith("u:")&&!y.some(V=>V.key===o)&&(o="__custom"),C(),G()})(),{element:l,destroy:()=>{p=!0,Pe===j&&(Pe=null),e.removeEventListener("pointerup",$),e.removeEventListener("keyup",$)}}}function yt(e){Se("pp-wgk-base",Ge);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let l=document.createElement("span");l.className=`pp-wgk-screw pp-wgk-screw--${u}`,a.appendChild(l)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let u=Je(e.subtitle);u.className="pp-wgk-subtitle",r.appendChild(u)}let o=Qt(a,r,e);a.appendChild(r);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:p,presetBar:o.element}}function $e(e=2,a={}){Se("pp-wgk-base",Ge);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function He(e){Se("pp-wgk-base",Ge);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var Qe=0;function Yt(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function Jt(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function _t(e,a,r,i={}){Se("pp-wgk-base",Ge),Qe+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Qe}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||Ce,s=i.size||70,o=i.cap||"obsidian",p=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":bt),c=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${s}px`),u.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let _=Je(c.toUpperCase());_.className="pp-wgk-knob-label",_.title=c,u.appendChild(_)}let l=document.createElement("div");l.className="pp-wgk-knob-stage",l.tabIndex=0,l.setAttribute("role","slider"),l.setAttribute("aria-label",c);let h=we(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),f=Gt(o,n,p,Qe,h);l.appendChild(f),u.appendChild(l);let m=null;i.showValue!==!1&&(m=Je(""),m.className="pp-wgk-knob-value",u.appendChild(m));let g=f.querySelector(".pp-wgk-knob-arc"),S=f.querySelector(".pp-wgk-knob-arc-glow"),b=f.querySelector(".pp-wgk-knob-pointer"),w=document.createElement("span");w.className="pp-wgk-knob-aura",w.setAttribute("aria-hidden","true"),l.insertBefore(w,f),e&&na(e,u,l,S,g,n);let k=Number(t.minValue),E=Number(t.maxValue),x=Number(t.defaultValue),v=Ne(t,we(t,Number.isFinite(r)?r:x)),d=()=>{let _=we(t,v),N=-135+_*270;if(g&&S)if(_>.004){let Q=ft(50,50,41.5,-135,N);g.setAttribute("d",Q),S.setAttribute("d",Q),g.style.opacity="1",S.style.opacity="0.7"}else g.setAttribute("d",""),S.setAttribute("d","");b&&b.setAttribute("transform",`rotate(${N.toFixed(2)} 50 50)`),m&&(m.textContent=ot(t,v)),l.setAttribute("aria-valuemin",String(k)),l.setAttribute("aria-valuemax",String(E)),l.setAttribute("aria-valuenow",String(v)),l.setAttribute("aria-valuetext",ot(t,v))},L=(_,N=!1)=>{if(!Number.isFinite(_))return;let Q=Ne(t,we(t,_));if(!N&&Math.abs(Q-v)<1e-12){d();return}v=Q,d(),N&&(i.onInput?i.onInput(v):zt(e,t.id,v),Jt(u,t.id,v))},W=(_,N=!1)=>L(Ne(t,q(_)),N),C=null;l.addEventListener("pointerdown",_=>{if(!(_.button!==void 0&&_.button!==0)){C={pointerId:_.pointerId,startY:_.clientY,startNorm:we(t,v)};try{l.setPointerCapture(_.pointerId)}catch{}l.style.cursor="grabbing",l.focus({preventScroll:!0}),_.preventDefault()}}),l.addEventListener("pointermove",_=>{if(!C||C.pointerId!==_.pointerId)return;let N=_.shiftKey?480:150;W(C.startNorm+(C.startY-_.clientY)/N,!0)});let G=_=>{!C||_&&C.pointerId!==_.pointerId||(C=null,l.style.cursor="ns-resize")};return l.addEventListener("pointerup",G),l.addEventListener("pointercancel",G),l.addEventListener("lostpointercapture",G),l.addEventListener("wheel",_=>{_.preventDefault();let N=we(t,v),Q=(_.deltaY<0?1:-1)*(_.shiftKey?.008:.025);W(N+Q,!0)},{passive:!1}),l.addEventListener("dblclick",()=>L(x,!0)),l.addEventListener("keydown",_=>{let N=we(t,v);if(_.key==="ArrowUp"||_.key==="ArrowRight")N+=_.shiftKey?.1:.02;else if(_.key==="ArrowDown"||_.key==="ArrowLeft")N-=_.shiftKey?.1:.02;else if(_.key==="PageUp")N+=.1;else if(_.key==="PageDown")N-=.1;else if(_.key==="Home")N=0;else if(_.key==="End")N=1;else return;_.preventDefault(),W(N,!0)}),e&&jt(e,{paramId:t.id,getValue:()=>v,apply:_=>L(_,!0),defaultValue:x}),Yt(u,t.id,_=>L(_,!1)),d(),{el:u,info:t,getValue:()=>v,setValue:L,setFromCode:_=>{Number.isFinite(_)&&(v=Ne(t,we(t,_)),d())}}}var ye=32,re=64,dt=new WeakMap;function Xt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function ut(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?me(i,a,r):a}function gt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(ye),wave:new Float32Array(re),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Zt(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function ea(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of s){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of o){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=ut(t),e.meterPeak=ut(n)}function ta(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?me((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,Zt(e),ea(e,a);let t=0,n=0,s=0,o=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let b=e.timeFloat,w=0,k=0;for(let x=0;x<b.length;x++){let v=b[x];w+=v*v;let d=v<0?-v:v;d>k&&(k=d)}t=Math.sqrt(w/Math.max(1,b.length)),n=k;let E=Math.max(1,Math.floor(b.length/re));for(let x=0;x<re;x++)r.wave[x]=me(b[Math.min(b.length-1,x*E)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let b=e.timeBytes,w=0,k=0;for(let x=0;x<b.length;x++){let v=(b[x]-128)/128;w+=v*v;let d=v<0?-v:v;d>k&&(k=d)}t=Math.sqrt(w/Math.max(1,b.length)),n=k;let E=Math.max(1,Math.floor(b.length/re));for(let x=0;x<re;x++)r.wave[x]=me(((b[Math.min(b.length-1,x*E)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let b=e.freq.length,w=Math.max(2,Math.floor(b*.06)),k=Math.max(w+1,Math.floor(b*.28)),E=Math.max(k+1,Math.floor(b*.82)),x=(v,d)=>{let L=0,W=Math.min(b,d);for(let C=v;C<W;C++)L+=e.freq[C];return W>v?L/(W-v)/255:0};s=x(1,w),o=x(w,k),p=x(k,E);for(let v=0;v<ye;v++){let d=v/ye,L=(v+1)/ye,W=Math.max(1,Math.floor(1+Math.pow(d,1.8)*(b-2))),C=Math.max(W+1,Math.floor(1+Math.pow(L,1.8)*(b-2))),G=0;for(let _=W;_<Math.min(b,C);_++)G=Math.max(G,e.freq[_]);r.spectrum[v]=Math.pow(G/255,.82)}}}catch{}let u=q(Math.max(t*2.8,e.meterLevel));n=q(Math.max(n*1.35,e.meterPeak,u*.82));let l=u>.014||n>.03;if(!c)for(let b=0;b<ye;b++){let w=l?n*Math.pow(1-b/ye,.8)*(.55+.45*Math.sin(a*.004+b*.7)):0;r.spectrum[b]+=(Math.max(0,w)-r.spectrum[b])*.25}let h=me(i*28,.05,.7),f=me(i*6.5,.02,.25);r.level+=(u-r.level)*(u>r.level?h:f),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(q(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(q(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(q(p*1.35)-r.high)*(p>r.high?.45:.16),r.active=l,r.time=a/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let g=q(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));r.transient=g,g>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,g*1.15)),e.springVel+=g*6.5),e.kick*=Math.exp(-i*4.8);let S=l?r.level*.55+r.peak*.65:0;return e.springVel+=(S-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=q(Math.max(e.kick,e.spring*.55)),r}function aa(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=gt(e);return r.triedAnalyser=!0,r}let a=dt.get(e);return a||(a=gt(e),dt.set(e,a)),a}function ht(e){let a=aa(e);return ta(a,Xt())}var Ae=[],ra=new WeakMap,mt=new WeakMap,Xe=new WeakMap,Ve=0,We=0;function na(e,a,r,i,t,n){Ae.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),pa()}function ia(e){let a=(e||Ce).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Ye(e,a){let[r,i,t]=ia(e);return`rgba(${r},${i},${t},${q(a).toFixed(3)})`}function sa(e,a){if(!e||mt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(re),new Float32Array(re),new Float32Array(re)],deadFrames:0};a.overlayList.push(n),mt.set(e,n)}function oa(e,a,r,i){let t=Xe.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Xe.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>sa(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function la(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let p=r/1e3,c=a.level,u=a.peak,l=Math.min(1.4,a.spring),h=q(c*.62+l*.48+u*.18),f=Ce;e.trails.pop();let m=new Float32Array(re);for(let x=0;x<re;x++){let v=a.wave[x]||0,d=Math.sin(p*2.2+x*.36)*.14+Math.sin(p*3.7+x*.91)*.05;m[x]=v*(.35+u*.9+l*.35)+d*(a.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let g=o*.58,S=o*(.04+Math.min(.14,h*.1+u*.055));for(let x=e.trails.length-1;x>=0;x--){let v=e.trails[x],d=(.1+h*.32)*(1-x*.3);n.beginPath();for(let L=0;L<re;L++){let W=L/(re-1)*s,C=g+v[L]*S;L===0?n.moveTo(W,C):n.lineTo(W,C)}n.strokeStyle=Ye(f,d),n.lineWidth=Math.max(.7,(.8+h*1.35)*(1-x*.2)*(s/480)),n.lineJoin="round",n.shadowColor=f,n.shadowBlur=4+u*8+l*5,n.stroke()}let b=ye,w=Math.max(1,s*.0035),k=Math.max(1.2,(s-w*(b-1))/b-w),E=o*(.06+Math.min(.2,h*.15+l*.06));for(let x=0;x<b;x++){let v=a.spectrum[x]||0;!a.active&&v<.01&&(v=.05+.05*Math.max(0,Math.sin(p*2.4+x*.55)));let d=Math.pow(q(v),.85)*(.35+h*.75),L=Math.max(1,d*E),W=x*(k+w),C=n.createLinearGradient(0,o,0,o-L);C.addColorStop(0,Ye(Ce,.08+h*.18)),C.addColorStop(.65,Ye(De,.2+h*.3)),C.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),n.fillStyle=C,n.shadowColor=f,n.shadowBlur=2+u*5,n.fillRect(W,o-L,k,L)}n.restore()}function Ze(e){Ve=0;let a=!1;for(let r=Ae.length-1;r>=0;r--){let i=Ae[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Ae.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&oa(t,i.node,i.accent,e);let n=ht(i.node),s=q(n.level*.52+n.peak*.42+n.kick*.55),o=me(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=me(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}Ae.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=Xe.get(i);if(!t)return;let n=ht(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,la(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=ra.get(s);if(!o)continue;let p=Number(s.dataset.ppSet||"0");e-p>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",q(n.level*.5+n.kick*.7).toFixed(3))}}),a?(We=0,Ve=requestAnimationFrame(Ze)):(We+=1,We<40&&(Ve=requestAnimationFrame(Ze)))}function pa(){typeof requestAnimationFrame=="function"&&(Ve||(We=0,Ve=requestAnimationFrame(Ze)))}var Et={identifier:"com.riffbox.wam.crush-comp",name:"PocketProd Crush Comp",vendor:"PocketProd.",description:"Three-band OTT-style compressor with upward/downward depth and gain-reduction meters.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","compressor","multiband","ott","dynamics"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},ca=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r;class n extends i{constructor(o){super(o),this._blocks=0}_generateWamParameterInfo(){return{splitLow:new t("splitLow",{type:"float",label:"Low Split",defaultValue:180,minValue:80,maxValue:800,exponent:.4,units:"Hz"}),splitHigh:new t("splitHigh",{type:"float",label:"High Split",defaultValue:2800,minValue:1e3,maxValue:9e3,exponent:.4,units:"Hz"}),upward:new t("upward",{type:"float",label:"Upward",defaultValue:.5,minValue:0,maxValue:1,units:""}),downward:new t("downward",{type:"float",label:"Downward",defaultValue:.6,minValue:0,maxValue:1,units:""}),threshold:new t("threshold",{type:"float",label:"Threshold",defaultValue:-24,minValue:-54,maxValue:0,units:"dB"}),inputGain:new t("inputGain",{type:"float",label:"Input Gain",defaultValue:1,minValue:.25,maxValue:4,exponent:.5,units:"x"}),outputGain:new t("outputGain",{type:"float",label:"Output Gain",defaultValue:1,minValue:0,maxValue:4,exponent:.5,units:"x"}),mix:new t("mix",{type:"float",label:"Mix",defaultValue:1,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize(),this._lp=[0,0,0,0,0,0,0,0],this._hp=[0,0,0,0,0,0,0,0],this._env=[0,0,0,0,0,0],this._gain=[1,1,1,1,1,1],this._meter={low:0,mid:0,high:0},this._blocks=0}_process(o,p,c,u){let l=c[0],h=u[0];if(!h||h.length===0)return;let f=a.sampleRate,m=this._parameterInterpolators,g=P=>m[P].values[o],S=Math.min(f*.4,Math.max(40,g("splitLow"))),b=Math.max(S*1.5,Math.min(f*.42,g("splitHigh"))),w=g("upward"),k=g("downward"),E=g("threshold"),x=g("inputGain"),v=g("outputGain"),d=g("mix"),L=!!(l&&l.length>0),W=Math.min(2,h.length),C=Math.tan(Math.PI*S/f),G=1.4142,_=1/(1+C*(C+G)),N=C*_,Q=C*N,Y=Math.tan(Math.PI*b/f),be=1/(1+Y*(Y+G)),A=Y*be,I=Y*A,T=1-Math.exp(-1/(.004*f)),$=1-Math.exp(-1/(.08*f)),j=1-Math.exp(-1/(.012*f)),_e=1-Math.exp(-1/(.12*f)),y=1-1/(1+k*11),V=w*.7;for(let P=0;P<W;P++){let R=h[P],H=L?l[Math.min(P,l.length-1)]:null,ee=this._lp[P*2],J=this._lp[P*2+1],ne=this._hp[P*2],ie=this._hp[P*2+1],O=this._env[P*3],se=this._env[P*3+1],K=this._env[P*3+2],U=this._gain[P*3],oe=this._gain[P*3+1],le=this._gain[P*3+2];for(let pe=o;pe<p;pe++){let fe=(H?H[pe]:0)*x,de=fe-J,Z=_*ee+N*de,ce=J+N*ee+Q*de;ee=2*Z-ee,J=2*ce-J;let xe=ce;de=fe-ie,Z=be*ne+A*de,ce=ie+A*ne+I*de,ne=2*Z-ne,ie=2*ce-ie;let ke=fe-G*Z-ce,Fe=fe-xe-ke;O+=(Math.abs(xe)>O?T:$)*(Math.abs(xe)-O),se+=(Math.abs(Fe)>se?T:$)*(Math.abs(Fe)-se),K+=(Math.abs(ke)>K?T:$)*(Math.abs(ke)-K);let ve=Ue=>{if(Ue<1e-7)return 0;let Ee=20*Math.log10(Ue);if(Ee>E)return-(Ee-E)*y;if(k>0||w>0){let qe=Math.max(E-36,Ee);return(E-qe)*V}return 0},Ie=Math.max(-36,Math.min(18,ve(O))),F=Math.max(-36,Math.min(18,ve(se))),B=Math.max(-36,Math.min(18,ve(K))),D=Ie<U?j:_e,z=F<oe?j:_e,X=B<le?j:_e;U+=(Ie-U)*D,oe+=(F-oe)*z,le+=(B-le)*X;let ue=Math.pow(10,U/20),ge=Math.pow(10,oe/20),te=Math.pow(10,le/20),ae=(xe*ue+Fe*ge+ke*te)*v;R[pe]=fe/x*(1-d)+ae*d}this._lp[P*2]=ee,this._lp[P*2+1]=J,this._hp[P*2]=ne,this._hp[P*2+1]=ie,this._env[P*3]=O,this._env[P*3+1]=se,this._env[P*3+2]=K,this._gain[P*3]=U,this._gain[P*3+1]=oe,this._gain[P*3+2]=le,P===0&&(this._meter.low+=(U-this._meter.low)*.25,this._meter.mid+=(oe-this._meter.mid)*.25,this._meter.high+=(le-this._meter.high)*.25)}if(this._blocks++,this._blocks>=8){this._blocks=0;try{this.port.postMessage({__ppMeter:{low:this._meter.low,mid:this._meter.mid,high:this._meter.high}})}catch{}}}}if(!r.PocketProdCrushCompProcessor){r.PocketProdCrushCompProcessor=n;try{a.registerProcessor(e,n)}catch(s){console.warn(s)}}return n},Oe=class extends st{static async addModules(a,r){await super.addModules(a,r),await he(a.audioWorklet,ca,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={low:0,mid:0,high:0},this.port.addEventListener("message",r=>{let i=r.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},tt=class extends rt{constructor(a,r){super(a,r),Object.assign(this._descriptor,Et)}async createAudioNode(){await Oe.addModules(this.audioContext,this.moduleId);let a=new Oe(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r="#fbbf24",i={},t={};try{let[A,I]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);i=A||{},t=I||{}}catch(A){console.warn("Crush Comp GUI could not read parameters",A)}let n=new Map;for(let A of Object.values(i)){if(!A||typeof A!="object")continue;let I=typeof A.id=="string"&&A.id?A.id:"";I&&n.set(I,{...A,id:I})}let s=A=>{let I=t[A]?.value;return Number.isFinite(I)?I:n.get(A)?.defaultValue??0},o=A=>A>=1e3?`${(A/1e3).toFixed(2)} kHz`:`${Math.round(A)} Hz`,p=A=>`${Math.round(A*100)}%`,c=yt({title:"Crush Comp",subtitle:"OTT MULTIBAND",tagline:"Three-band upward and downward compression with split-frequency control and live gain reduction.",accent:r,variant:"black",screws:!0,presetId:Et.identifier,presets:[{name:"Gentle Glue",values:{splitLow:180,splitHigh:2800,upward:.32,downward:.42,threshold:-20,inputGain:1,outputGain:1.1,mix:1}},{name:"OTT Pump",values:{splitLow:160,splitHigh:3200,upward:.78,downward:.85,threshold:-30,inputGain:1.25,outputGain:.95,mix:1}},{name:"Vocal Polish",values:{splitLow:110,splitHigh:5200,upward:.4,downward:.5,threshold:-22,inputGain:1.15,outputGain:1,mix:.85}},{name:"Master Smash",values:{splitLow:140,splitHigh:3600,upward:.9,downward:.95,threshold:-36,inputGain:1.5,outputGain:.9,mix:1}},{name:"EDM Multiband",values:{splitLow:120,splitHigh:4200,upward:.7,downward:.75,threshold:-28,inputGain:1.35,outputGain:.95,mix:1}},{name:"Dubstep Growl",values:{splitLow:260,splitHigh:2600,upward:.55,downward:.9,threshold:-32,inputGain:1.6,outputGain:.85,mix:.9}},{name:"Lo-Fi Crush",values:{splitLow:300,splitHigh:1800,upward:.85,downward:.65,threshold:-34,inputGain:1.8,outputGain:.9,mix:.8}}]}),u=c.root,l=c.body;u.classList.add("pp-cc"),u.style.background="radial-gradient(120% 90% at 20% 0%, rgba(251,146,60,0.22), transparent 56%), radial-gradient(90% 70% at 88% 0%, rgba(251,191,36,0.14), transparent 58%), linear-gradient(160deg, #1b120b 0%, #090706 52%, #151006 100%)",u.style.borderColor="rgba(251,146,60,0.24)",Se("pp-cc-style",`.pp-cc-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(251,146,60,0.24);background:#080605;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 20px rgba(0,0,0,0.44);}
.pp-cc-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(251,146,60,0.22);background:rgba(0,0,0,0.3);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-cc-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;color:#fff1df;}
.pp-cc-strip span:last-child{flex:none;white-space:nowrap;font-size:8.5px;font-weight:700;color:#fbbf24;letter-spacing:0.04em;}
.pp-cc-split{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 6px;min-width:0;}
@media (max-width:350px){.pp-cc .pp-wgk-title-wrap{flex-basis:100%;}.pp-cc .pp-wgk-subtitle{text-align:left;}}`);let h=document.createElement("div");h.className="pp-cc-strip";let f=document.createElement("span"),m=document.createElement("span");h.append(f,m),l.appendChild(h);let g=document.createElement("canvas");g.width=540,g.height=216,g.className="pp-cc-canvas",g.setAttribute("aria-label","Crush Comp three-band crossover spectrum and gain reduction meters"),l.appendChild(g);let S=new Map,b=(A,I,T={})=>{let $=n.get(I);if(!$)return null;let j=_t(a,$,s(I),{accent:T.accent||r,size:T.size||58,cap:T.cap||"obsidian",label:T.label,format:T.format});return S.set(I,j),A.appendChild(j.el),j},w=(A,I)=>{let T=S.get(A);return T&&Number.isFinite(T.getValue())?T.getValue():s(A)||I};l.appendChild(He("Crossover"));let k=$e(2,{gap:"8px 8px"});b(k,"splitLow",{label:"Low Split",format:o,accent:"#22d3ee",size:62}),b(k,"splitHigh",{label:"High Split",format:o,accent:"#fb7185",size:62}),l.appendChild(k),l.appendChild(He("Dynamics"));let E=$e(3,{gap:"8px 6px"});b(E,"upward",{label:"Upward",format:p,accent:"#5ce1b9"}),b(E,"downward",{label:"Downward",format:p,accent:"#fb923c"}),b(E,"threshold",{label:"Threshold",format:A=>`${A.toFixed(1)} dB`,accent:"#fbbf24"}),l.appendChild(E),l.appendChild(He("Output"));let x=$e(3,{gap:"8px 6px"});b(x,"inputGain",{label:"Input Gain",format:A=>`${A.toFixed(2)}\xD7`,accent:"#a78bfa"}),b(x,"outputGain",{label:"Output Gain",format:A=>`${A.toFixed(2)}\xD7`,accent:"#a78bfa"}),b(x,"mix",{label:"Mix",format:p,accent:"#f2ede2"}),l.appendChild(x);let v=A=>{let I=A&&A.detail&&A.detail.data;if(!I||!I.id)return;let T=n.get(I.id);if(!T)return;let $=Number(I.value);if(!Number.isFinite($))return;I.normalized&&($=T.minValue+$*(T.maxValue-T.minValue));let j=S.get(I.id);j&&j.setFromCode($)};a.addEventListener("wam-automation",v);let d=g.getContext("2d"),L=0,W=!0,C=0,G={low:0,mid:0,high:0},_=Math.PI*2,N="",Q="",Y=[{key:"low",label:"LOW",color:"#22d3ee"},{key:"mid",label:"MID",color:"#fbbf24"},{key:"high",label:"HIGH",color:"#fb7185"}],be=()=>{if(!W)return;C+=.016;let A=Math.max(40,w("splitLow",180)),I=Math.max(A*1.2,w("splitHigh",2800)),T=Math.max(0,Math.min(1,w("upward",.5))),$=Math.max(0,Math.min(1,w("downward",.6))),j=w("threshold",-24),_e=w("inputGain",1),M=w("outputGain",1),y=Math.max(0,Math.min(1,w("mix",1))),V=`LOW ${o(A)} \xB7 HIGH ${o(I)} \xB7 THR ${j.toFixed(1)} dB`,P=`UP ${Math.round(T*100)}% \xB7 DOWN ${Math.round($*100)}% \xB7 MIX ${Math.round(y*100)}%`;V!==N&&(N=V,f.textContent=V),P!==Q&&(Q=P,m.textContent=P);let R=typeof a.getMeterState=="function"?a.getMeterState():{low:0,mid:0,high:0},H={low:Number.isFinite(Number(R?.low))?Number(R.low):0,mid:Number.isFinite(Number(R?.mid))?Number(R.mid):0,high:Number.isFinite(Number(R?.high))?Number(R.high):0},ee=Math.abs(H.low)+Math.abs(H.mid)+Math.abs(H.high)>.02;if(Y.forEach((F,B)=>{let D=ee?H[F.key]:Math.sin(C*(1.15+B*.27)+B*1.9)*(2.2+$*5.5)-$*3.2+T*1.6*Math.sin(C*.8+B);G[F.key]+=(D-G[F.key])*.14}),!d){L=requestAnimationFrame(be);return}let J=g.width,ne=g.height;d.clearRect(0,0,J,ne);let ie=d.createLinearGradient(0,0,J,ne);ie.addColorStop(0,"#14100b"),ie.addColorStop(.55,"#080605"),ie.addColorStop(1,"#120c08"),d.fillStyle=ie,d.fillRect(0,0,J,ne);let O=16,se=16,K=28,U=102,oe=148,le=19,pe=30,fe=18e3,de=Math.log(fe/pe),Z=J-O-se,ce=F=>O+Math.log(Math.max(pe,Math.min(fe,F))/pe)/de*Z,xe=ce(A),ke=ce(I);[[O,xe,"rgba(34,211,238,0.07)"],[xe,ke,"rgba(251,191,36,0.07)"],[ke,O+Z,"rgba(251,113,133,0.07)"]].forEach(([F,B,D])=>{d.fillStyle=D,d.fillRect(F,K,Math.max(0,B-F),U)}),d.strokeStyle="rgba(255,255,255,0.06)",d.lineWidth=1;for(let F=0;F<=4;F++){let B=K+U*F/4;d.beginPath(),d.moveTo(O,B),d.lineTo(O+Z,B),d.stroke()}[100,1e3,1e4].forEach(F=>{let B=ce(F);d.beginPath(),d.moveTo(B,K),d.lineTo(B,K+U),d.stroke()});let ve=40;for(let F=0;F<ve;F++){let B=(F+.5)/ve,D=pe*Math.exp(B*de),z=D<A,X=!z&&D<I,ue=z?Y[0]:X?Y[1]:Y[2],te=ee?Math.max(0,Math.min(.55,-G[z?"low":X?"mid":"high"]/28)):0,ae=.24+.32*Math.abs(Math.sin(B*10.5+C*1.1+(z?0:X?1.3:2.5)))+te*.35+.09*Math.sin(C*2.3+F*.7),Ee=Math.max(.04,Math.min(1,ae*(.55+.45*Math.min(1.5,_e*.8))))*U*.86,qe=Math.max(2,Z/ve-2),Mt=O+B*Z,at=K+U-Ee,je=d.createLinearGradient(0,at,0,K+U);je.addColorStop(0,ue.color),je.addColorStop(1,"rgba(0,0,0,0.08)"),d.fillStyle=je,d.globalAlpha=.9,d.fillRect(Mt,at,qe,Ee)}d.globalAlpha=1;let Ie=F=>{d.beginPath();for(let B=0;B<=100;B++){let D=pe*Math.exp(B/100*de),z,X=1/(1+Math.pow(D/A,4)),ue=1/(1+Math.pow(I/Math.max(1,D),4));F===0?z=X:F===2?z=ue:z=Math.max(0,Math.min(1,1-X-ue+0));let ge=O+B/100*Z,te=K+U-Math.min(1,z)*U*.9;B===0?d.moveTo(ge,te):d.lineTo(ge,te)}d.strokeStyle=Y[F].color,d.lineWidth=1.6,d.globalAlpha=.9,d.stroke()};d.save(),d.shadowBlur=5,[0,1,2].forEach(F=>{d.shadowColor=Y[F].color,Ie(F)}),d.restore(),d.globalAlpha=1,[A,I].forEach((F,B)=>{let D=ce(F);d.setLineDash([3,4]),d.strokeStyle=B===0?"rgba(34,211,238,0.65)":"rgba(251,113,133,0.65)",d.lineWidth=1,d.beginPath(),d.moveTo(D,K),d.lineTo(D,K+U),d.stroke(),d.setLineDash([]),d.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',d.fillStyle=B===0?"#67e8f9":"#fda4af",d.textBaseline="bottom",d.textAlign=B===0?"left":"right",d.fillText(o(F),D+(B===0?4:-4),K+U-2)}),d.fillStyle="rgba(255,255,255,0.03)",d.fillRect(O,oe-12,Z,le*3+10),d.strokeStyle="rgba(255,255,255,0.07)",d.strokeRect(O+.5,oe-11.5,Z-1,le*3+9),Y.forEach((F,B)=>{let D=oe+B*le+11,z=Math.max(-30,Math.min(18,G[F.key])),X=O+44,ue=J-se-54,ge=ue-X,te=X+ge*.56;d.font='700 9px "JetBrains Mono", ui-monospace, monospace',d.textBaseline="middle",d.textAlign="left",d.fillStyle=F.color,d.fillText(F.label,O+6,D),d.fillStyle="rgba(255,255,255,0.07)",d.fillRect(X,D-4,ge,8),d.fillStyle="rgba(255,255,255,0.18)",d.fillRect(te-.5,D-6,1,12),d.fillStyle="rgba(255,255,255,0.12)";for(let ae=1;ae<6;ae++)d.fillRect(X+ge*ae/6,D+4,1,2);if(z<0){let ae=Math.min(1,-z/24)*(ue-te);d.fillStyle=-z>12?"#fb7185":z<-3?"#fb923c":"#fbbf24",d.globalAlpha=.9,d.fillRect(te,D-3.5,Math.max(1,ae),7),d.globalAlpha=1}else if(z>0){let ae=Math.min(1,z/18)*(te-X);d.fillStyle="#5ce1b9",d.fillRect(te-ae,D-3.5,Math.max(1,ae),7)}d.textAlign="right",d.fillStyle=z>0?"#5ce1b9":"#ffd9b0",d.fillText(`${z>0?"+":""}${z.toFixed(1)} dB`,J-se-5,D)}),d.font='700 10px "JetBrains Mono", ui-monospace, monospace',d.textBaseline="top",d.textAlign="left",d.fillStyle="#fb923c",d.fillText("3-BAND CROSSOVER \xB7 LIVE SPECTRUM",O,8),d.textAlign="right",d.fillStyle="#fde68a",d.fillText(`GAIN REDUCTION \xB7 THR ${j.toFixed(1)} dB`,J-se,8),d.font='600 8px "JetBrains Mono", ui-monospace, monospace',d.fillStyle="rgba(255,209,160,0.6)",d.textAlign="center",d.fillText(`${M.toFixed(2)}\xD7 OUT \xB7 ${Math.round(y*100)}% MIX`,J/2,ne-12),L=requestAnimationFrame(be)};return L=requestAnimationFrame(be),u.disconnectGui=()=>{W=!1,cancelAnimationFrame(L),a.removeEventListener("wam-automation",v)},u}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{tt as default};
