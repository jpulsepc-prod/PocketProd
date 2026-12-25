var Xt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},kt=Xt,Zt=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,o),t.length),d=Math.min(this._storageCapacity()-o,l),c=l-d;return this._copy(t,0,this.storage,o,d),this._copy(t,d,this.storage,0,c),Atomics.store(this.write_ptr,0,(o+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===n)return 0;let l=!Number.isInteger(t),d=Math.min(this._availableRead(n,o),l?t.length:t);if(l){let c=Math.min(this._storageCapacity()-n,d),u=d-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,u)}return Atomics.store(this.read_ptr,0,(n+d)%this._storageCapacity()),d}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let o=t-n-1;return n>=t&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(t,n,o,l,d){for(let c=0;c<d;c++)o[l+c]=t[n+c]}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.RingBuffer||(s.RingBuffer=r)}return r},vt=Zt,ea=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,o,l=void 0){if(l===void 0?l=r.DefaultArrayCapacity:l=Math.max(l,r.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let d=n*l;return t.getStorageForCapacity(d,o)}constructor(t,n,o,l,d=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,d===void 0?d=r.DefaultArrayCapacity:d=Math.max(d,r.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(t)!=this._arrayLength&&(o=!1),o}read(t,n){if(t.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;n&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamArrayRingBuffer||(s.WamArrayRingBuffer=r)}return r},ta=ea;var aa=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,o=void 0){o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent);let l=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,o,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,u)=>{let p=0;switch(c){case"wam-automation":p=r.WamAutomationEventBytes;break;case"wam-transport":p=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":p=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":p=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=p,this._encodeEventType[c]=u,this._decodeEventType[u]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=n,l===void 0?l=r.DefaultExtraBytesPerEvent:l=Math.max(l,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,o){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(o)?o:-1),l+=8,l}_encode(t){let n=0,{type:o,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let d=this._eventSizeBytes[o];n=this._writeHeader(d,o,l);let{data:c}=t,u=this._encodeParameterId[c.id],{value:p,normalized:h}=c;this._eventBytesView.setUint16(n,u),n+=2,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-transport":{let d=this._eventSizeBytes[o];n=this._writeHeader(d,o,l);let{data:c}=t,{currentBar:u,currentBarStarted:p,tempo:h,timeSigNumerator:w,timeSigDenominator:m,playing:g}=c;this._eventBytesView.setUint32(n,u),n+=4,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setFloat64(n,h),n+=8,this._eventBytesView.setUint8(n,w),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let d=this._eventSizeBytes[o];n=this._writeHeader(d,o,l);let{data:c}=t,{bytes:u}=c,p=0;for(;p<3;)this._eventBytesView.setUint8(n,u[p]),n+=1,p++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let d=null;if(t.type==="wam-info"){let{data:w}=t;d=new TextEncoder().encode(w.instanceId)}else{let{data:w}=t;d=w.bytes}let c=d.length,u=this._eventSizeBytes[o];n=this._writeHeader(u+c,o,l),this._eventBytesView.setUint32(n,c),n+=4;let p=n+c;p>this._eventBytesAvailable&&console.error(`Event requires ${p} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(d),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let o=this._eventBytesView.getFloat64(t);switch(o===-1&&(o=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let d=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let u=this._decodeParameterId[l];return{type:n,time:o,data:{id:u,value:d,normalized:c}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let d=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let u=this._eventBytesView.getUint8(t);t+=1;let p=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:o,data:{currentBar:l,currentBarStarted:d,tempo:c,timeSigNumerator:u,timeSigDenominator:p,playing:h}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],d=0;for(;d<3;)l[d]=this._eventBytesView.getUint8(t),t+=1,d++;return{type:n,time:o,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let d=new Uint8Array(l);if(d.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let u={instanceId:new TextDecoder().decode(d)};return{type:n,time:o,data:u}}else return{type:n,time:o,data:{bytes:d}}}default:break}return!1}write(...t){let n=t.length,o=this._rb.availableWrite,l=0,d=0;for(;d<n;){let c=t[d],u=this._encode(c),p=u.byteLength,h=0;if(o>=p)p===0?l++:h=this._rb.push(u);else break;o-=h,d++}return d-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,o=0;for(;n>0;){o=this._rb.pop(this._eventSizeArray),n-=o;let l=this._eventSizeView.getUint32(0),d=new Uint8Array(this._eventBytes,0,l-4);o=this._rb.pop(d),n-=o;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let o=-1;n in this._parameterCodes?o=this._parameterCodes[n]:(o=this._generateParameterCode(),this._parameterCodes[n]=o),this._encodeParameterId[n]=o,this._decodeParameterId[o]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamEventRingBuffer||(s.WamEventRingBuffer=r)}return r},yt=aa,ra=(e,a,...r)=>{let s=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([s],{type:"text/javascript"}));return e.addModule(t)},xe=ra,na=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let s=a.webAudioModules.getModuleScope(e);s.WamParameter||(s.WamParameter=r)}return r},ia=na,sa=e=>{let a=globalThis,r=(d,c)=>c===0?d:d**1.5**-c,s=(d,c)=>c===0?d:d**1.5**c,t=(d,c,u,p=0)=>r(c===0&&u===1?d:(d-c)/(u-c)||0,p),n=(d,c,u,p=0)=>c===0&&u===1?s(d,p):s(d,p)*(u-c)+c,o=(d,c,u)=>d>=c&&d<=u;class l{constructor(c,u={}){let{type:p,label:h,defaultValue:w,minValue:m,maxValue:g,discreteStep:M,exponent:b,choices:v,units:k}=u;p===void 0&&(p="float"),h===void 0&&(h=""),w===void 0&&(w=0),v===void 0&&(v=[]),p==="boolean"||p==="choice"?(M=1,m=0,v.length?g=v.length-1:g=1):(m===void 0&&(m=0),g===void 0&&(g=1),M===void 0&&(M=0),b===void 0&&(b=0),k===void 0&&(k=""));let E=`Param config error | ${c}: `;if(m>=g)throw Error(E.concat("minValue must be less than maxValue"));if(!o(w,m,g))throw Error(E.concat("defaultValue out of range"));if(M%1||M<0)throw Error(E.concat("discreteStep must be a non-negative integer"));if(M>0&&(m%1||g%1||w%1))throw Error(E.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(p==="choice"&&!v.length)throw Error(E.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=h,this.type=p,this.defaultValue=w,this.minValue=m,this.maxValue=g,this.discreteStep=M,this.exponent=b,this.choices=v,this.units=k}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let d=a.webAudioModules.getModuleScope(e);d.WamParameterInfo||(d.WamParameterInfo=l)}return l},oa=sa,la=e=>{let a=globalThis,r=128,s="0_0";class t{static _tables;static _tableReferences;constructor(o,l,d=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(r),this._tableKey=s,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=o;this._discrete=!!c,this._N=this._discrete?0:l,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(d),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===s)return;let{id:l}=this.info,d=t._tableReferences[o];if(d){let c=d.indexOf(l);c!==-1&&d.splice(c,1),d.length===0&&(delete t._tables[o],delete t._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,o].join("_"),d=this._tableKey,{id:c}=this.info;if(l!==d){if(t._tables[l]){let u=t._tableReferences[l];u?u.push(c):t._tableReferences[l]=[c]}else{let u=Math.abs(o);u=Math.pow(3-u,u*(u+2));let p=u===1,h=this._N,w=new Float32Array(h+1);if(p)for(let m=0;m<=h;++m)w[m]=m/h;else for(let m=0;m<=h;++m)w[m]=(m/h)**u;t._tables[l]=w,t._tableReferences[l]=[c]}this._removeTableReference(d),this._skew=o,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(o,l=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,l){if(this.done)return;let d=l-o,c=0,u=this._N-this._n;if(this._discrete||!u)c=d;else{if(u<d&&(c=Math.min(d-u,r),l-=c),l>o)if(this._inverted)for(let p=o;p<l;++p){let h=1-this._table[this._N-++this._n];this.values[p]=this._startValue+h*this._deltaValue}else for(let p=o;p<l;++p){let h=this._table[++this._n];this.values[p]=this._startValue+h*this._deltaValue}c>0&&(o=l,l+=c)}c>0&&(this.values.fill(this._endValue,o,l),this._filled+=c),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},pa=la,ca=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:s}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:o,WamParameter:l,WamParameterInterpolator:d}=t;class c extends r{constructor(p){super();let{groupId:h,moduleId:w,instanceId:m,useSab:g}=p.processorOptions;if(!w)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=w,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!g&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,s.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...p){let h=0;for(;h<p.length;)this._eventQueue.push({id:0,event:p[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...p){s.emitEvents(this,...p)}clearEvents(){this._eventQueue=[]}process(p,h,w){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),g=0;for(;g<m.length;){let{range:M,events:b}=m[g],[v,k]=M,E=0;for(;E<b.length;)this._processEvent(b[E]),E++;this._interpolateParameterValues(v,k),this._process(v,k,p,h,w),g++}return!0}destroy(){this._destroyed=!0,this.port.close(),s.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(p=>{let h=this._parameterInfo[p];this._parameterState[p]=new l(this._parameterInfo[p]),this._parameterInterpolators[p]=new d(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(p){if(p.data.request){let{id:h,request:w,content:m}=p.data,g={id:h,response:w},M=w.split("/"),b=M[0],v=M[1];if(g.content="error",b==="get")if(v==="parameterInfo"){let{parameterIds:k}=m;k.length||(k=Object.keys(this._parameterInfo));let E={},y=0;for(;y<k.length;){let i=k[y];E[i]=this._parameterInfo[i],y++}g.content=E}else if(v==="parameterValues"){let{normalized:k,parameterIds:E}=m;g.content=this._getParameterValues(k,E)}else v==="state"?g.content=this._getState():v==="compensationDelay"&&(g.content=this.getCompensationDelay());else if(b==="set"){if(v==="parameterValues"){let{parameterValues:k}=m;this._setParameterValues(k,!0),delete g.content}else if(v==="state"){let{state:k}=m;this._setState(k),delete g.content}}else if(b==="add"){if(v==="event"){let{event:k}=m;this._eventQueue.push({id:h,event:k}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(b==="remove"){if(v==="events"){let k=this._eventQueue.map(E=>E.id);this.clearEvents(),g.content=k}}else if(b==="connect"){if(v==="events"){let{wamInstanceId:k,output:E}=m;this._connectEvents(k,E),delete g.content}}else if(b==="disconnect"){if(v==="events"){let{wamInstanceId:k,output:E}=m;this._disconnectEvents(k,E),delete g.content}}else if(b==="initialize"){if(v==="processor")this._initialize(),this._initialized=!0,delete g.content;else if(v==="eventSab"){let{mainToAudioEventSab:k,audioToMainEventSab:E}=m;this._audioToMainEventSab=E,this._mainToAudioEventSab=k;let y=Object.keys(this._parameterInfo);this._eventWriter=new o(n,this._audioToMainEventSab,y),this._eventReader=new o(n,this._mainToAudioEventSab,y),this._eventSabReady=!0,delete g.content}}this.port.postMessage(g)}else p.data.destroy&&this.destroy()}_onTransport(p){console.error("_onTransport not implemented!")}_onMidi(p){console.error("_onMidi not implemented!")}_onSysex(p){console.error("_onMidi not implemented!")}_onMpe(p){console.error("_onMpe not implemented!")}_onOsc(p){console.error("_onOsc not implemented!")}_setState(p){p.parameterValues&&this._setParameterValues(p.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(p,h){let w={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let m=0;for(;m<h.length;){let g=h[m],M=this._parameterState[g];w[g]={id:g,value:p?M.normalizedValue:M.value,normalized:p},m++}return w}_setParameterValues(p,h){let w=Object.keys(p),m=0;for(;m<w.length;)this._setParameterValue(p[w[m]],h),m++}_setParameterValue(p,h){let{id:w,value:m,normalized:g}=p,M=this._parameterState[w];if(!M)return;g?M.normalizedValue=m:M.value=m;let b=this._parameterInterpolators[w];h?b.setEndValue(M.value):b.setStartValue(M.value)}_interpolateParameterValues(p,h){let w=Object.keys(this._parameterInterpolators),m=0;for(;m<w.length;)this._parameterInterpolators[w[m]].process(p,h),m++}_connectEvents(p,h){s.connectEvents(this.groupId,this.instanceId,p,h)}_disconnectEvents(p,h){if(typeof p>"u"){s.disconnectEvents(this.groupId,this.instanceId);return}s.disconnectEvents(this.groupId,this.instanceId,p,h)}_getProcessingSlices(){let p="add/event",{currentTime:h,sampleRate:w}=a,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((k,E)=>k.event.time-E.event.time),this._eventQueueRequiresSort=!1);let g=0;for(;g<this._eventQueue.length;){let{id:k,event:E}=this._eventQueue[g],y=E.time-h,i=y>0?Math.round(y*w):0;if(i<this._samplesPerQuantum)m[i]?m[i].push(E):m[i]=[E],k?this.port.postMessage({id:k,response:p}):this._eventSabReady?this._eventWriter.write(E):this.port.postMessage({event:E}),this._eventQueue.shift(),g=-1;else break;g++}let M=[],b=Object.keys(m);b[0]!=="0"&&(b.unshift("0"),m[0]=[]);let v=b.length-1;for(g=0;g<b.length;){let k=b[g],E=parseInt(k),y=g<v?parseInt(b[g+1]):this._samplesPerQuantum;M.push({range:[E,y],events:m[k]}),g++}return M}_processEvent(p){switch(p.type){case"wam-automation":this._setParameterValue(p.data,!0);break;case"wam-transport":this._onTransport(p.data);break;case"wam-midi":this._onMidi(p.data);break;case"wam-sysex":this._onSysex(p.data);break;case"wam-mpe":this._onMpe(p.data);break;case"wam-osc":this._onOsc(p.data);break;default:break}}_process(p,h,w,m,g){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},da=ca,Je=vt(),Xe=yt(),_t=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await xe(r,vt,a),await xe(r,yt,a),await xe(r,ta,a),await xe(r,ia,a),await xe(r,oa,a),await xe(r,pa,a),await xe(r,da,a)}constructor(e,a){let{audioContext:r,groupId:s,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:s,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",s=this._generateMessageId();return new Promise(t=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(s=>{this._pendingResponses[r]=s,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let s=e[a],t="add/event",n=this._generateMessageId(),o=!1;new Promise((l,d)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{o||d()},this.port.postMessage({id:n,request:t,content:{event:s}})}).then(l=>{o=!0,delete this._pendingEvents[n],this._onEvent(s)}).catch(l=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(s=>{this._pendingResponses[a]=s,this.port.postMessage({id:a,request:e})}).then(s=>{s.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",s=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[s]=t,this.port.postMessage({id:s,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:s,eventSab:t}=a;if(r){let{id:n,content:o}=a,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(o))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:o}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=Xe.getStorageForEventCapacity(Je,n),this._audioToMainEventSab=Xe.getStorageForEventCapacity(Je,n),this._eventWriter=new Xe(Je,this._mainToAudioEventSab,o),this._eventReader=new Xe(Je,this._audioToMainEventSab,o);let l="initialize/eventSab",d=this._generateMessageId();new Promise((c,u)=>{this._pendingResponses[d]=c,this.port.postMessage({id:d,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(p=>{this._onEvent(p)})},100)})}else s&&this._onEvent(s)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var Y=e=>Math.max(0,Math.min(1,e)),ke=(e,a,r)=>e<a?a:e>r?r:e;function Ie(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function Me(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,s=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>r===0?l:Math.pow(l,Math.pow(1.5,-r));if(s===0&&t===1)return Y(n(a));let o=(a-s)/(t-s||1);return Y(n(Number.isFinite(o)?o:0))}function Ze(e,a){let r=Y(a),s=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=u=>s===0?u:Math.pow(u,Math.pow(1.5,s)),l=t===0&&n===1?o(r):o(r)*(n-t)+t,d=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=l;return d>0&&(c=t+Math.round((l-t)/d)*d),ke(c,t,n)}function Et(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let d=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-d)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),o=2;t>=500?o=0:t>=20||n>=100?o=1:t>=1?o=2:o=3;let l=a.toFixed(o);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function ua(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function mt(e){let a=document.createElement("span");return a.textContent=e,a}var st=`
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
`,Mt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},je="#FF8800",Rt="#FFB259",at="#4ADE80";function Ve(e,a,r,s){let t=(s-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function Vt(e,a,r,s,t){let n=Ve(e,a,r,s),o=Ve(e,a,r,t),l=Math.abs(t-s)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${l} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function ga(e,a,r,s,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let o=Mt[e]||Mt.obsidian,l=-135+Y(t)*270,d=Ve(50,50,39.6,l),c=Ve(50,50,45.2,l),u=[];for(let p=0;p<=12;p++){let h=-135+270*p/12,w=p%2===0,m=Ve(50,50,w?45.5:46.2,h),g=Ve(50,50,w?49:48.2,h);u.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${g.x.toFixed(2)}" y2="${g.y.toFixed(2)}" stroke="rgba(210,218,224,${w?.7:.36})" stroke-width="${w?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${je}"/>
        <stop offset="62%" stop-color="${Rt}"/>
        <stop offset="100%" stop-color="${at}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${u.join("")}</g>
    <path d="${Vt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${s})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${d.x.toFixed(2)}" y1="${d.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${at}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${s})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${s})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${at}"/>
    </g>
  `,n}var ha="riffbox-studio",ma=3,nt="kv",et=null;function It(){return et||(et=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=s=>{a||(a=!0,e(s))};try{let s=indexedDB.open(ha,ma);s.onupgradeneeded=()=>{let t=s.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},s.onsuccess=()=>r(s.result),s.onerror=()=>r(null),s.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),et)}function wt(e){return`pluginUserPresets:${e}`}function Bt(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,s]of Object.entries(e)){let t=Number(s);r&&Number.isFinite(t)&&(a[r]=t)}return a}function Nt(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let s=0;s<e.length;s++){let t=e[s];if(!t||typeof t!="object")continue;let n=t,o=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!o)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${s}`,d=l,c=1;for(;r.has(d);)c+=1,d=`${l}-${c}`;r.add(d);let u=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:d,name:o,createdAt:u,values:Bt(n.values)})}return a}function Tt(e){return`riffbox:${wt(e)}`}function ut(e){try{let a=window.localStorage.getItem(Tt(e));return a?Nt(JSON.parse(a)):[]}catch{return[]}}function tt(e,a){try{return window.localStorage.setItem(Tt(e),JSON.stringify(a)),!0}catch{return!1}}async function ba(e){let a=await It();return a?new Promise(r=>{try{let s=a.transaction(nt,"readonly").objectStore(nt).get(wt(e));s.onsuccess=()=>r(Nt(s.result)),s.onerror=()=>r(ut(e))}catch{r(ut(e))}}):ut(e)}async function fa(e,a){let r=await It();return r?new Promise(s=>{try{let t=r.transaction(nt,"readwrite");t.objectStore(nt).put(JSON.parse(JSON.stringify(a)),wt(e)),t.oncomplete=()=>s(!0),t.onerror=()=>s(tt(e,a)),t.onabort=()=>s(tt(e,a))}catch{s(tt(e,a))}}):tt(e,a)}var St=new WeakMap,Ge=null,At=0;function wa(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Ge;return a&&!a.node?(a.node=e,St.set(e,a),Ge=null,a):St.get(e)??null}function xa(e,a){if(!e)return;let r=wa(e);r&&r.addControl(a)}function ka(e){let a=[],r=new Set;for(let s of e??[]){if(!s||typeof s.name!="string")continue;let t=s.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:Bt(s.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function va(e,a,r){let s=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=s;let t=ka(r.presets),n=[],o=[],l="__custom",d=!1,c=!1,u="",p=document.createElement("div");p.className="pp-wgk-presetbar",p.setAttribute("role","group"),p.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let w=document.createElement("button");w.type="button",w.className="pp-wgk-preset-arrow pp-wgk-preset-next",w.textContent="\u25B6",w.title="Next preset",w.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let g=document.createElement("select");g.className="pp-wgk-preset-select",g.setAttribute("aria-label","Preset"),g.title="Choose a factory or user preset",m.appendChild(g);let M=document.createElement("button");M.type="button",M.className="pp-wgk-preset-save",M.textContent="+ Save",M.title="Save the current knob positions as a custom preset",M.setAttribute("aria-label","Save current settings as a custom preset"),p.append(h,m,w,M);let b=document.createElement("form");b.className="pp-wgk-preset-form",b.hidden=!0;let v=document.createElement("input");v.type="text",v.className="pp-wgk-preset-input",v.maxLength=32,v.placeholder="Preset name",v.setAttribute("aria-label","New preset name"),v.autocomplete="off",v.spellcheck=!1;let k=document.createElement("button");k.type="submit",k.className="pp-wgk-preset-confirm",k.textContent="Save";let E=document.createElement("button");E.type="button",E.className="pp-wgk-preset-cancel",E.textContent="Cancel",b.append(v,k,E),a.append(p,b);let y=()=>[...t.map((f,x)=>({key:`f:${x}`,kind:"factory",name:f.name,values:f.values})),...n.map(f=>({key:`u:${f.id}`,kind:"user",name:f.name,values:f.values}))],i=()=>{let f=new Set,x=[];for(let P of o)f.has(P.paramId)||(f.add(P.paramId),x.push(P));return x},I=()=>{let f={};for(let x of i()){let P=x.getValue();Number.isFinite(P)&&(f[x.paramId]=P)}return f},B=(f,x)=>Object.prototype.hasOwnProperty.call(f,x.paramId)&&Number.isFinite(f[x.paramId])?f[x.paramId]:x.defaultValue,W=f=>{let x=i();if(x.length===0)return!1;for(let P of x){let A=P.getValue(),L=B(f.values,P);if(!Number.isFinite(A)||Math.abs(A-L)>Math.max(1e-4,Math.abs(L)*5e-4))return!1}return!0},R=()=>{let f=JSON.stringify([t.map(x=>x.name),n.map(x=>[x.id,x.name])]);if(f!==u){u=f,g.innerHTML="";let x=document.createElement("option");x.value="__custom",x.textContent="Custom",x.disabled=!0,g.appendChild(x);let P=document.createElement("optgroup");P.label="Factory Presets",t.forEach((L,H)=>{let ee=document.createElement("option");ee.value=`f:${H}`,ee.textContent=L.name,P.appendChild(ee)}),g.appendChild(P);let A=document.createElement("optgroup");if(A.label="User Saved Presets",n.length===0){let L=document.createElement("option");L.value="__none",L.textContent="No saved presets yet",L.disabled=!0,A.appendChild(L)}else n.forEach(L=>{let H=document.createElement("option");H.value=`u:${L.id}`,H.textContent=L.name,A.appendChild(H)});g.appendChild(A)}g.value=l,g.value!==l&&(g.value="__custom")},D=()=>{if(c||d)return;let x=y().find(P=>W(P));l=x?x.key:"__custom",R()},_=(f,x,P)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:s,presetName:f,presetKind:x,values:{...P}}}))}catch{}},N=f=>{c=!0;try{let x=new Map;for(let P of i())x.set(P.paramId,B(f.values,P));for(let P of o){let A=x.get(P.paramId);if(A!==void 0)try{P.apply(A)}catch{}}}finally{c=!1}l=f.key,R(),_(f.name,f.kind,I())},Z=f=>{let x=y();if(x.length===0)return;let P=x.findIndex(H=>H.key===l),A=P<0?f>0?0:x.length-1:(P+f+x.length)%x.length;N(x[A]);let L=g.value;g.value=L};h.addEventListener("click",()=>Z(-1)),w.addEventListener("click",()=>Z(1)),g.addEventListener("change",()=>{let f=y().find(x=>x.key===g.value);f?N(f):R()});let ve="",S=()=>{let f=y().find(P=>P.key===l),x=`My Preset ${n.length+1}`;f&&f.name.toLowerCase()!=="init"&&(x=`${f.name} Custom`),n.some(P=>P.name.toLowerCase()===x.toLowerCase())&&(x=`My Preset ${n.length+1}`),ve=x,v.value=x,b.hidden=!1,window.setTimeout(()=>{try{v.focus({preventScroll:!0}),v.select()}catch{}},0)},F=()=>{b.hidden=!0},C=(f,x)=>{M.textContent=f,M.dataset.state=x?"saved":"error",window.setTimeout(()=>{d||(M.textContent="+ Save",delete M.dataset.state)},1300)},q=async()=>{let f=v.value.trim().slice(0,32)||ve||`My Preset ${n.length+1}`,x=I(),P=n.find(H=>H.name.toLowerCase()===f.toLowerCase()),A="";if(P)P.values=x,P.createdAt=Date.now(),A=`u:${P.id}`;else{At+=1;let H=`p${Date.now().toString(36)}${At.toString(36)}`;n.push({id:H,name:f,values:x,createdAt:Date.now()}),A=`u:${H}`}let L=await fa(s,n);d||(F(),l=A,R(),C(L?"Saved":"Save failed",L),_(f,"user",x))};M.addEventListener("click",()=>{if(!b.hidden){F();return}S()}),E.addEventListener("click",()=>{F();try{M.focus({preventScroll:!0})}catch{}}),v.addEventListener("keydown",f=>{f.key==="Escape"&&(f.preventDefault(),F())}),b.addEventListener("submit",f=>{f.preventDefault(),q()});let z=()=>{window.setTimeout(D,0)};e.addEventListener("pointerup",z),e.addEventListener("keyup",z),e.addEventListener("wheel",()=>window.setTimeout(D,30),{passive:!0});let ye={node:null,element:p,addControl:f=>{o.push(f)}};return Ge=ye,R(),(async()=>{let f=await ba(s);if(d)return;n=f;let x=y();l.startsWith("u:")&&!x.some(P=>P.key===l)&&(l="__custom"),R(),D()})(),{element:p,destroy:()=>{d=!0,Ge===ye&&(Ge=null),e.removeEventListener("pointerup",z),e.removeEventListener("keyup",z)}}}function Dt(e){Ie("pp-wgk-base",st);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let u of["tl","tr","bl","br"]){let p=document.createElement("span");p.className=`pp-wgk-screw pp-wgk-screw--${u}`,a.appendChild(p)}let r=document.createElement("div");r.className="pp-wgk-head";let s=document.createElement("div");if(s.className="pp-wgk-title-wrap",e.title){let u=document.createElement("span");u.className="pp-wgk-kicker",u.textContent=e.brand||"PocketProd \xB7 WAM 2.0",s.appendChild(u)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",t.append(n,o),s.appendChild(t),r.appendChild(s),e.subtitle){let u=mt(e.subtitle);u.className="pp-wgk-subtitle",r.appendChild(u)}let l=va(a,r,e);a.appendChild(r);let d=null;e.tagline&&(d=document.createElement("div"),d.className="pp-wgk-tagline",d.textContent=e.tagline,a.appendChild(d));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:r,titleEl:t,taglineEl:d,presetBar:l.element}}function Wt(e=2,a={}){Ie("pp-wgk-base",st);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function zt(e){Ie("pp-wgk-base",st);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}var gt=0;function ya(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",s=>{let t=s.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function _a(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function $t(e,a,r,s={}){Ie("pp-wgk-base",st),gt+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${gt}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};s.label&&(t.label=s.label),s.format&&(t.format=s.format);let n=s.accent||je,o=s.size||70,l=s.cap||"obsidian",d=s.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":Rt),c=t.label||t.id,u=document.createElement("div");if(u.className="pp-wgk-knob",u.style.setProperty("--wgk-knob-size",`${o}px`),u.style.setProperty("--wgk-accent",n),s.showLabel!==!1){let _=mt(c.toUpperCase());_.className="pp-wgk-knob-label",_.title=c,u.appendChild(_)}let p=document.createElement("div");p.className="pp-wgk-knob-stage",p.tabIndex=0,p.setAttribute("role","slider"),p.setAttribute("aria-label",c);let h=Me(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),w=ga(l,n,d,gt,h);p.appendChild(w),u.appendChild(p);let m=null;s.showValue!==!1&&(m=mt(""),m.className="pp-wgk-knob-value",u.appendChild(m));let g=w.querySelector(".pp-wgk-knob-arc"),M=w.querySelector(".pp-wgk-knob-arc-glow"),b=w.querySelector(".pp-wgk-knob-pointer"),v=document.createElement("span");v.className="pp-wgk-knob-aura",v.setAttribute("aria-hidden","true"),p.insertBefore(v,w),e&&La(e,u,p,M,g,n);let k=Number(t.minValue),E=Number(t.maxValue),y=Number(t.defaultValue),i=Ze(t,Me(t,Number.isFinite(r)?r:y)),I=()=>{let _=Me(t,i),N=-135+_*270;if(g&&M)if(_>.004){let Z=Vt(50,50,41.5,-135,N);g.setAttribute("d",Z),M.setAttribute("d",Z),g.style.opacity="1",M.style.opacity="0.7"}else g.setAttribute("d",""),M.setAttribute("d","");b&&b.setAttribute("transform",`rotate(${N.toFixed(2)} 50 50)`),m&&(m.textContent=Et(t,i)),p.setAttribute("aria-valuemin",String(k)),p.setAttribute("aria-valuemax",String(E)),p.setAttribute("aria-valuenow",String(i)),p.setAttribute("aria-valuetext",Et(t,i))},B=(_,N=!1)=>{if(!Number.isFinite(_))return;let Z=Ze(t,Me(t,_));if(!N&&Math.abs(Z-i)<1e-12){I();return}i=Z,I(),N&&(s.onInput?s.onInput(i):ua(e,t.id,i),_a(u,t.id,i))},W=(_,N=!1)=>B(Ze(t,Y(_)),N),R=null;p.addEventListener("pointerdown",_=>{if(!(_.button!==void 0&&_.button!==0)){R={pointerId:_.pointerId,startY:_.clientY,startNorm:Me(t,i)};try{p.setPointerCapture(_.pointerId)}catch{}p.style.cursor="grabbing",p.focus({preventScroll:!0}),_.preventDefault()}}),p.addEventListener("pointermove",_=>{if(!R||R.pointerId!==_.pointerId)return;let N=_.shiftKey?480:150;W(R.startNorm+(R.startY-_.clientY)/N,!0)});let D=_=>{!R||_&&R.pointerId!==_.pointerId||(R=null,p.style.cursor="ns-resize")};return p.addEventListener("pointerup",D),p.addEventListener("pointercancel",D),p.addEventListener("lostpointercapture",D),p.addEventListener("wheel",_=>{_.preventDefault();let N=Me(t,i),Z=(_.deltaY<0?1:-1)*(_.shiftKey?.008:.025);W(N+Z,!0)},{passive:!1}),p.addEventListener("dblclick",()=>B(y,!0)),p.addEventListener("keydown",_=>{let N=Me(t,i);if(_.key==="ArrowUp"||_.key==="ArrowRight")N+=_.shiftKey?.1:.02;else if(_.key==="ArrowDown"||_.key==="ArrowLeft")N-=_.shiftKey?.1:.02;else if(_.key==="PageUp")N+=.1;else if(_.key==="PageDown")N-=.1;else if(_.key==="Home")N=0;else if(_.key==="End")N=1;else return;_.preventDefault(),W(N,!0)}),e&&xa(e,{paramId:t.id,getValue:()=>i,apply:_=>B(_,!0),defaultValue:y}),ya(u,t.id,_=>B(_,!1)),I(),{el:u,info:t,getValue:()=>i,setValue:B,setFromCode:_=>{Number.isFinite(_)&&(i=Ze(t,Me(t,_)),I())}}}var Le=32,de=64,Pt=new WeakMap;function Ea(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function Ct(e,a=0,r=1){let s=Number(e);return Number.isFinite(s)?ke(s,a,r):a}function Lt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(Le),wave:new Float32Array(de),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Ma(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let s=a.getAnalyser();s&&typeof s.getByteFrequencyData=="function"&&(r=s)}}catch{}if(!r)try{let s=a&&a.context;if(s&&typeof s.createAnalyser=="function"&&typeof a.connect=="function"){let t=s.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function Sa(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,s=null;try{r&&typeof r.getMeterState=="function"&&(s=r.getMeterState())}catch{s=null}if(!s||typeof s!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let d of o){let c=Number(s[d]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let d of l){let c=Number(s[d]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=Ct(t),e.meterPeak=Ct(n)}function Aa(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let s=e.lastSample>0?ke((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,Ma(e),Sa(e,a);let t=0,n=0,o=0,l=0,d=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let b=e.timeFloat,v=0,k=0;for(let y=0;y<b.length;y++){let i=b[y];v+=i*i;let I=i<0?-i:i;I>k&&(k=I)}t=Math.sqrt(v/Math.max(1,b.length)),n=k;let E=Math.max(1,Math.floor(b.length/de));for(let y=0;y<de;y++)r.wave[y]=ke(b[Math.min(b.length-1,y*E)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let b=e.timeBytes,v=0,k=0;for(let y=0;y<b.length;y++){let i=(b[y]-128)/128;v+=i*i;let I=i<0?-i:i;I>k&&(k=I)}t=Math.sqrt(v/Math.max(1,b.length)),n=k;let E=Math.max(1,Math.floor(b.length/de));for(let y=0;y<de;y++)r.wave[y]=ke(((b[Math.min(b.length-1,y*E)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let b=e.freq.length,v=Math.max(2,Math.floor(b*.06)),k=Math.max(v+1,Math.floor(b*.28)),E=Math.max(k+1,Math.floor(b*.82)),y=(i,I)=>{let B=0,W=Math.min(b,I);for(let R=i;R<W;R++)B+=e.freq[R];return W>i?B/(W-i)/255:0};o=y(1,v),l=y(v,k),d=y(k,E);for(let i=0;i<Le;i++){let I=i/Le,B=(i+1)/Le,W=Math.max(1,Math.floor(1+Math.pow(I,1.8)*(b-2))),R=Math.max(W+1,Math.floor(1+Math.pow(B,1.8)*(b-2))),D=0;for(let _=W;_<Math.min(b,R);_++)D=Math.max(D,e.freq[_]);r.spectrum[i]=Math.pow(D/255,.82)}}}catch{}let u=Y(Math.max(t*2.8,e.meterLevel));n=Y(Math.max(n*1.35,e.meterPeak,u*.82));let p=u>.014||n>.03;if(!c)for(let b=0;b<Le;b++){let v=p?n*Math.pow(1-b/Le,.8)*(.55+.45*Math.sin(a*.004+b*.7)):0;r.spectrum[b]+=(Math.max(0,v)-r.spectrum[b])*.25}let h=ke(s*28,.05,.7),w=ke(s*6.5,.02,.25);r.level+=(u-r.level)*(u>r.level?h:w),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-s*5.2)),r.bass+=(Y(o*1.25)-r.bass)*(o>r.bass?.45:.16),r.mid+=(Y(l*1.2)-r.mid)*(l>r.mid?.45:.16),r.high+=(Y(d*1.35)-r.high)*(d>r.high?.45:.16),r.active=p,r.time=a/1e3,e.slowLevel+=(u-e.slowLevel)*(u>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let g=Y(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));r.transient=g,g>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,g*1.15)),e.springVel+=g*6.5),e.kick*=Math.exp(-s*4.8);let M=p?r.level*.55+r.peak*.65:0;return e.springVel+=(M-e.spring)*170*s,e.springVel*=Math.exp(-11*s),e.spring+=e.springVel*s,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=Y(Math.max(e.kick,e.spring*.55)),r}function Pa(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=Lt(e);return r.triedAnalyser=!0,r}let a=Pt.get(e);return a||(a=Lt(e),Pt.set(e,a)),a}function it(e){let a=Pa(e);return Aa(a,Ea())}var He=[],Ca=new WeakMap,Ft=new WeakMap,bt=new WeakMap,Ue=0,rt=0;function La(e,a,r,s,t,n){He.push({node:e,el:a,stage:r,glowEl:s,arcEl:t,accent:n,deadFrames:0}),Ba()}function Fa(e){let a=(e||je).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let s=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return s?[Number(s[1]),Number(s[2]),Number(s[3])]:[255,136,0]}function ht(e,a){let[r,s,t]=Fa(e);return`rgba(${r},${s},${t},${Y(a).toFixed(3)})`}function Ra(e,a){if(!e||Ft.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let s=document.createElement("div");s.className="pp-wgk-reactive-wrap",r.insertBefore(s,e),s.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),s.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(de),new Float32Array(de),new Float32Array(de)],deadFrames:0};a.overlayList.push(n),Ft.set(e,n)}function Va(e,a,r,s){let t=bt.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},bt.set(e,t),e.classList.add("pp-wgk--reactive")),(s-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=s,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>Ra(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function Ia(e,a,r){let s=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==s.width||t.height!==s.height)&&(t.width=Math.max(1,s.width||480),t.height=Math.max(1,s.height||200));let o=t.width,l=t.height;n.clearRect(0,0,o,l);let d=r/1e3,c=a.level,u=a.peak,p=Math.min(1.4,a.spring),h=Y(c*.62+p*.48+u*.18),w=je;e.trails.pop();let m=new Float32Array(de);for(let y=0;y<de;y++){let i=a.wave[y]||0,I=Math.sin(d*2.2+y*.36)*.14+Math.sin(d*3.7+y*.91)*.05;m[y]=i*(.35+u*.9+p*.35)+I*(a.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let g=l*.58,M=l*(.04+Math.min(.14,h*.1+u*.055));for(let y=e.trails.length-1;y>=0;y--){let i=e.trails[y],I=(.1+h*.32)*(1-y*.3);n.beginPath();for(let B=0;B<de;B++){let W=B/(de-1)*o,R=g+i[B]*M;B===0?n.moveTo(W,R):n.lineTo(W,R)}n.strokeStyle=ht(w,I),n.lineWidth=Math.max(.7,(.8+h*1.35)*(1-y*.2)*(o/480)),n.lineJoin="round",n.shadowColor=w,n.shadowBlur=4+u*8+p*5,n.stroke()}let b=Le,v=Math.max(1,o*.0035),k=Math.max(1.2,(o-v*(b-1))/b-v),E=l*(.06+Math.min(.2,h*.15+p*.06));for(let y=0;y<b;y++){let i=a.spectrum[y]||0;!a.active&&i<.01&&(i=.05+.05*Math.max(0,Math.sin(d*2.4+y*.55)));let I=Math.pow(Y(i),.85)*(.35+h*.75),B=Math.max(1,I*E),W=y*(k+v),R=n.createLinearGradient(0,l,0,l-B);R.addColorStop(0,ht(je,.08+h*.18)),R.addColorStop(.65,ht(at,.2+h*.3)),R.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),n.fillStyle=R,n.shadowColor=w,n.shadowBlur=2+u*5,n.fillRect(W,l-B,k,B)}n.restore()}function ft(e){Ue=0;let a=!1;for(let r=He.length-1;r>=0;r--){let s=He[r];if(!s.el.isConnected){s.deadFrames+=1,s.deadFrames>90&&He.splice(r,1);continue}s.deadFrames=0,a=!0;let t=s.el.closest(".pp-wgk");t&&Va(t,s.node,s.accent,e);let n=it(s.node),o=Y(n.level*.52+n.peak*.42+n.kick*.55),l=ke(n.spring,0,1.4);s.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),s.stage.style.setProperty("--wgk-spring",l.toFixed(3)),s.stage.classList.toggle("is-hot",o>.3||n.kick>.25),s.glowEl&&(s.glowEl.style.opacity=ke(.28+n.level*.32+l*.45,0,1).toFixed(3),s.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),s.arcEl&&(s.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${s.accent})`:"")}He.forEach(r=>{if(!r.el.isConnected)return;let s=r.el.closest(".pp-wgk");if(!s)return;let t=bt.get(s);if(!t)return;let n=it(t.node);s.style.setProperty("--wgk-level",n.level.toFixed(3)),s.style.setProperty("--wgk-peak",n.peak.toFixed(3)),s.classList.toggle("pp-wgk--live",n.active);for(let o of t.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(a=!0,Ia(o,n,e));for(let o of t.meterList){if(!o.isConnected)continue;let l=Ca.get(o);if(!l)continue;let d=Number(o.dataset.ppSet||"0");e-d>160&&l.set(n.level,Math.max(n.peak,n.kick)),o.style.setProperty("--wgk-pulse",Y(n.level*.5+n.kick*.7).toFixed(3))}}),a?(rt=0,Ue=requestAnimationFrame(ft)):(rt+=1,rt<40&&(Ue=requestAnimationFrame(ft)))}function Ba(){typeof requestAnimationFrame=="function"&&(Ue||(rt=0,Ue=requestAnimationFrame(ft)))}var Ot="#f472b6";var Ht={identifier:"com.riffbox.wam.vhs-dream",name:"PocketProd VHS Dream",vendor:"PocketProd.",description:"VHS and tape dream machine: 1980s drift LFO, static noise, wash hall reverb, magic dark stereo chorus and heat saturation.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","vhs","tape","lofi","lo-fi","chorus","reverb","saturation","super vhs","baby audio","dream"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Na=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:s,WamParameterInfo:t}=r,n=6.283185307179586,o=(d,c,u)=>d<c?c:d>u?u:d;class l extends s{constructor(c){super(c),this._blocks=0}_generateWamParameterInfo(){return{drift:new t("drift",{type:"float",label:"Tape Drift",defaultValue:.35,minValue:0,maxValue:1,units:""}),static:new t("static",{type:"float",label:"Static Noise",defaultValue:.25,minValue:0,maxValue:1,units:""}),wash:new t("wash",{type:"float",label:"Wash Hall",defaultValue:.35,minValue:0,maxValue:1,units:""}),magic:new t("magic",{type:"float",label:"Magic Chorus",defaultValue:.4,minValue:0,maxValue:1,units:""}),heat:new t("heat",{type:"float",label:"Heat",defaultValue:.35,minValue:0,maxValue:1,units:""})}}_initialize(){super._initialize();let c=a.sampleRate||48e3;this._sr=c;let u=1024,p=Math.ceil(c*.055)+512;for(;u<p;)u<<=1;this._dSize=u,this._dMask=u-1,this._driftL=new Float32Array(u),this._driftR=new Float32Array(u),this._dWrite=0,this._driftPhase=0,this._flutterPhase=0;let h=1024,w=Math.ceil(c*.07)+512;for(;h<w;)h<<=1;this._cSize=h,this._cMask=h-1,this._chorusL=new Float32Array(h),this._chorusR=new Float32Array(h),this._cWrite=0,this._chorusPhase=0,this._chorusPhase2=0,this._chorusLpL=0,this._chorusLpR=0;let m=c/44100,g=b=>Math.max(8,Math.round(b*m)),M=g(23);this._hallCombL=[1557,1617,1491,1422].map(g),this._hallCombR=this._hallCombL.map(b=>b+M),this._hallApL=[556,441].map(g),this._hallApR=this._hallApL.map(b=>b+M),this._hCombL=this._hallCombL.map(b=>new Float32Array(b+2)),this._hCombR=this._hallCombR.map(b=>new Float32Array(b+2)),this._hCombIdxL=[0,0,0,0],this._hCombIdxR=[0,0,0,0],this._hCombFiltL=[0,0,0,0],this._hCombFiltR=[0,0,0,0],this._hApL=this._hallApL.map((b,v)=>new Float32Array(Math.max(b,this._hallApR[v])+2)),this._hApR=this._hallApR.map(b=>new Float32Array(b+2)),this._hApIdxL=[0,0],this._hApIdxR=[0,0],this._heatLpL=0,this._heatLpR=0,this._rngL=195948557,this._rngR=202374881,this._staticLpL=0,this._staticLpR=0,this._staticPhase=0,this._staticClickL=0,this._staticClickR=0,this._blocks=0}_process(c,u,p,h){let w=p[0],m=h[0];if(!m||m.length===0)return;let g=this._sr||a.sampleRate||48e3,M=this._parameterInterpolators,b=he=>M[he].values[c],v=o(b("drift"),0,1),k=o(b("static"),0,1),E=o(b("wash"),0,1),y=o(b("magic"),0,1),i=o(b("heat"),0,1),I=!!(w&&w.length>0),B=I?w.length:0,W=Math.min(2,m.length),R=m[0],D=W>1?m[1]:null,_=v>5e-4,N=k>5e-4,Z=E>5e-4,ve=y>5e-4,S=i>5e-4,F=1+i*8,C=i*.18,q=Math.tanh(C),z=1/(1+i*2.3),ye=o(13500*Math.pow(.35,i),2800,g*.45),me=1-Math.exp(-n*ye/g),f=1-Math.exp(-n*4200/g),x=y*.0058*g,P=.0135*g,A=o(.84+E*.07,0,.93),L=.42,H=E*2.25,ee=this._dWrite,U=this._driftPhase,G=this._flutterPhase,re=this._driftL,le=this._driftR,Se=this._dSize,_e=this._dMask,Q=this._cWrite,ue=this._chorusPhase,ne=this._chorusPhase2,ge=this._chorusLpL,fe=this._chorusLpR,Ee=this._chorusL,be=this._chorusR,ie=this._cSize,we=this._cMask,Ae=this._heatLpL,Fe=this._heatLpR,se=this._rngL,te=this._rngR,Pe=this._staticLpL,T=this._staticLpR,J=this._staticPhase,pe=this._staticClickL,Be=this._staticClickR,Gt=this._hCombL,Ut=this._hCombR,lt=this._hCombIdxL.slice(),pt=this._hCombIdxR.slice(),qe=this._hCombFiltL.slice(),Ke=this._hCombFiltR.slice(),jt=this._hApL,qt=this._hApR,ct=this._hApIdxL.slice(),dt=this._hApIdxR.slice(),Kt=this._hallCombL,Yt=this._hallCombR,Qt=this._hallApL,Jt=this._hallApR,Re=(he,Ne,Te,j)=>{let O=Ne%Te;O<0&&(O+=Te);let X=O|0,oe=O-X,ae=X+1&j,ce=he[X],V=he[ae];return ce+(V-ce)*oe};for(let he=c;he<u;he++){let Ne=I?w[0][he]:0,Te=I&&B>1?w[1][he]:Ne,j=Number.isFinite(Ne)?Ne:0,O=Number.isFinite(Te)?Te:0;if(re[ee]=j,le[ee]=O,_){U+=.36/g,U>=1&&(U-=1),G+=5.7/g,G>=1&&(G-=1);let X=Math.sin(n*U)+.28*Math.sin(n*G),oe=Math.max(1,(.006+v*.0065*X)*g),ae=ee-oe;j=Re(re,ae,Se,_e),O=Re(le,ae,Se,_e)}if(ee=ee+1&_e,S){let X=(Math.tanh(j*F+C)-q)*z,oe=(Math.tanh(O*F+C)-q)*z;Ae+=me*(X-Ae),Fe+=me*(oe-Fe),j=Ae,O=Fe}if(Ee[Q]=j,be[Q]=O,ve){ue+=.68/g,ue>=1&&(ue-=1),ne+=.93/g,ne>=1&&(ne-=1);let X=Math.max(1,P+x*Math.sin(n*ue)),oe=Math.max(1,P*1.35+x*Math.sin(n*ne)),ae=Math.max(1,P+x*Math.sin(n*ue+1.7)),ce=Math.max(1,P*1.35+x*Math.sin(n*ne+2.3)),V=.5*(Re(Ee,Q-X,ie,we)+Re(Ee,Q-oe,ie,we)),Ce=.5*(Re(be,Q-ae,ie,we)+Re(be,Q-ce,ie,we));ge+=f*(V-ge),fe+=f*(Ce-fe);let $=y*.68;j=j*(1-$)+ge*$*1.12,O=O*(1-$)+fe*$*1.12}if(Q=Q+1&we,Z){let X=0,oe=0;for(let V=0;V<4;V++){let Ce=Kt[V],$=lt[V];$>=Ce&&($=0);let De=Gt[V],We=De[$],Ye=We*(1-L)+qe[V]*L;qe[V]=Number.isFinite(Ye)?Ye:0,De[$]=j*.024+qe[V]*A,$++,$>=Ce&&($=0),lt[V]=$,X+=We;let ze=Yt[V],K=pt[V];K>=ze&&(K=0);let $e=Ut[V],Oe=$e[K],Qe=Oe*(1-L)+Ke[V]*L;Ke[V]=Number.isFinite(Qe)?Qe:0,$e[K]=O*.024+Ke[V]*A,K++,K>=ze&&(K=0),pt[V]=K,oe+=Oe}let ae=X*.25,ce=oe*.25;for(let V=0;V<2;V++){let Ce=Qt[V],$=ct[V];$>=Ce&&($=0);let De=jt[V],We=De[$],Ye=-ae+We;De[$]=ae+We*.5,$++,$>=Ce&&($=0),ct[V]=$,ae=Ye;let ze=Jt[V],K=dt[V];K>=ze&&(K=0);let $e=qt[V],Oe=$e[K],Qe=-ce+Oe;$e[K]=ce+Oe*.5,K++,K>=ze&&(K=0),dt[V]=K,ce=Qe}Number.isFinite(ae)&&Number.isFinite(ce)&&(j=j*(1-E*.16)+ae*H,O=O*(1-E*.16)+ce*H)}if(N){se=Math.imul(se,1664525)+1013904223>>>0;let X=se/2147483648-1;te=Math.imul(te,1664525)+1013904223>>>0;let oe=te/2147483648-1;Pe+=.22*(X-Pe),T+=.22*(oe-T),J+=7.3/g,J>=1&&(J-=1);let ae=.72+.28*Math.sin(n*J);pe*=.9,Be*=.9,se=Math.imul(se,1664525)+1013904223>>>0,se/4294967296<25e-5+k*9e-4&&(se=Math.imul(se,1664525)+1013904223>>>0,pe=Math.max(pe,.4+.6*(se/4294967296))),te=Math.imul(te,1664525)+1013904223>>>0,te/4294967296<25e-5+k*9e-4&&(te=Math.imul(te,1664525)+1013904223>>>0,Be=Math.max(Be,.4+.6*(te/4294967296)));let ce=(X-Pe)*.72+Pe*.16,V=(oe-T)*.72+T*.16;j+=(ce*ae+pe*X*1.4)*k*.33,O+=(V*ae+Be*oe*1.4)*k*.33}j=Math.tanh(j*1.04)/1.04,O=Math.tanh(O*1.04)/1.04,Number.isFinite(j)||(j=0),Number.isFinite(O)||(O=0),R[he]=j,D&&(D[he]=O)}this._dWrite=ee,this._driftPhase=U,this._flutterPhase=G,this._cWrite=Q,this._chorusPhase=ue,this._chorusPhase2=ne,this._chorusLpL=ge,this._chorusLpR=fe,this._heatLpL=Ae,this._heatLpR=Fe,this._rngL=se,this._rngR=te,this._staticLpL=Pe,this._staticLpR=T,this._staticPhase=J,this._staticClickL=pe,this._staticClickR=Be,this._hCombIdxL=lt,this._hCombIdxR=pt,this._hCombFiltL=qe,this._hCombFiltR=Ke,this._hApIdxL=ct,this._hApIdxR=dt,this._blocks++}}if(!r.PocketProdVhsDreamProcessor){r.PocketProdVhsDreamProcessor=l;try{a.registerProcessor(e,l)}catch(d){console.warn(d)}}return l},ot=class extends _t{static async addModules(a,r){await super.addModules(a,r),await xe(a.audioWorklet,Na,r)}constructor(a){super(a,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}})}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},Ta=[["drift","DRIFT"],["heat","HEAT"],["magic","MAGIC"],["wash","WASH"],["static","STATIC"]],xt=class extends kt{constructor(a,r){super(a,r),Object.assign(this._descriptor,Ht)}async createAudioNode(){await ot.addModules(this.audioContext,this.moduleId);let a=new ot(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r={},s={};try{let[S,F]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);r=S||{},s=F||{}}catch(S){console.warn("VHS Dream GUI could not read parameters",S)}let t=new Map;for(let S of Object.values(r)){if(!S||typeof S!="object")continue;let F=typeof S.id=="string"&&S.id?S.id:"";F&&t.set(F,{...S,id:F})}let n=S=>{let F=s[S]?.value;return Number.isFinite(F)?F:t.get(S)?.defaultValue??0},o=S=>Math.max(0,Math.min(1,Number.isFinite(S)?S:0)),l=Dt({title:"VHS Dream",subtitle:"STEREO CASSETTE",tagline:"Retro 80s cassette-deck faceplate with dual spinning tape reels, tape drift and neon VHS haze.",accent:Ot,variant:"glass",screws:!0,presetId:Ht.identifier,presets:[{name:"VHS Nostalgia",values:{drift:.6,static:.4,wash:.35,magic:.55,heat:.45}},{name:"Warm Memory",values:{drift:.35,static:.2,wash:.35,magic:.4,heat:.35}},{name:"Late Night Tape",values:{drift:.5,static:.3,wash:.55,magic:.6,heat:.4}},{name:"Dream Wash",values:{drift:.3,static:.2,wash:.75,magic:.7,heat:.25}},{name:"Damaged VHS",values:{drift:.85,static:.65,wash:.3,magic:.5,heat:.7}},{name:"Clean Copy",values:{drift:.1,static:.05,wash:.15,magic:.2,heat:.15}},{name:"Tape Haze",values:{drift:.45,static:.3,wash:.65,magic:.45,heat:.5}},{name:"1980s Drift",values:{drift:.72,static:.45,wash:.3,magic:.75,heat:.38}}]}),d=l.root,c=l.body;d.style.background="repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 1px, rgba(0,0,0,0.1) 1px 3px, transparent 3px 6px), radial-gradient(120% 90% at 82% 0%, rgba(34,211,238,0.16), transparent 54%), radial-gradient(100% 85% at 12% 0%, rgba(244,114,182,0.24), transparent 58%), linear-gradient(160deg, #241536 0%, #100a1b 52%, #1c1028 100%)",d.style.borderColor="rgba(244,114,182,0.32)",Ie("pp-vhs-style",`.pp-vhs-stripe{height:5px;border-radius:2px;background:repeating-linear-gradient(90deg, #FF8800 0 18%, #23272B 18% 36%, #4ADE80 36% 54%, #23272B 54% 72%, #FF8800 72% 90%, #4ADE80 90% 100%);box-shadow:0 0 10px rgba(255,136,0,0.35), inset 0 1px 0 rgba(255,255,255,0.25);opacity:0.95;}
.pp-vhs-canvas{display:block;width:100%;height:auto;border-radius:3px;border:1px solid #111315;background:#0B0D0E;box-shadow:inset 0 2px 7px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.05);}
.pp-vhs-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:3px;border:1px solid #111315;background:#15181A;box-shadow:inset 0 1px 2px rgba(0,0,0,0.6);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-vhs-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#FFB259;letter-spacing:0.04em;}
.pp-vhs-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#4ADE80;letter-spacing:0.08em;}`);let u=document.createElement("div");u.className="pp-vhs-stripe",c.appendChild(u);let p=document.createElement("div");p.className="pp-vhs-strip";let h=document.createElement("span"),w=document.createElement("span");h.textContent="DRIFT 35 \xB7 HEAT 35 \xB7 MAGIC 40 \xB7 WASH 35 \xB7 STATIC 25",w.textContent="SP \xB7 HI-FI",p.append(h,w),c.appendChild(p);let m=document.createElement("canvas");m.width=480,m.height=228,m.className="pp-vhs-canvas",m.setAttribute("aria-label","VHS Dream dual spinning tape reels"),c.appendChild(m),c.appendChild(zt("Tape Controls")),t.get("drift")&&(t.get("drift").format=S=>`${Math.round(S*100)}%`),t.get("static")&&(t.get("static").format=S=>`${Math.round(S*100)}%`),t.get("wash")&&(t.get("wash").format=S=>`${Math.round(S*100)}%`),t.get("magic")&&(t.get("magic").format=S=>`${Math.round(S*100)}%`),t.get("heat")&&(t.get("heat").format=S=>`${Math.round(S*100)}%`);let g=Wt(3,{gap:"6px 8px",narrowCols:2}),M=new Map,b=[],v=(S,F,C)=>{let q=t.get(S);if(!q)return;let z=$t(a,q,n(S),{accent:C,size:56,cap:"obsidian",label:F});M.set(S,z),b.push({id:S,knob:z}),g.appendChild(z.el)};v("drift","Drift","#22d3ee"),v("heat","Heat","#fb923c"),v("magic","Magic",Ot),v("wash","Wash","#a78bfa"),v("static","Static","#e2e8f0"),c.appendChild(g);let k=(S,F)=>{let C=M.get(S);return C&&Number.isFinite(C.getValue())?C.getValue():n(S)||F},E=()=>{h.textContent=Ta.map(([S,F])=>`${F} ${Math.round(o(k(S,0))*100)}`).join(" \xB7 "),w.textContent="SP \xB7 1986"};E();let y=S=>{let F=S&&S.detail&&S.detail.data;if(!F||!F.id)return;let C=t.get(F.id);if(!C)return;let q=Number(F.value);if(Number.isFinite(q)){F.normalized&&(q=C.minValue+q*(C.maxValue-C.minValue));for(let z of b)z.id===F.id&&z.knob.setFromCode(q);E()}};a.addEventListener("wam-automation",y);let i=m.getContext("2d"),I=0,B=!0,W=0,R=0,D=0,_=performance.now(),N=0,Z=(S,F,C,q,z,ye)=>{i.save(),i.translate(S,F),i.rotate(q);let me=i.createRadialGradient(0,0,C*.34,0,0,C);me.addColorStop(0,"#2A2F33"),me.addColorStop(.72,ye?z:"#3E444A"),me.addColorStop(1,"#15181A"),i.fillStyle=me,i.beginPath(),i.arc(0,0,C,0,Math.PI*2),i.fill(),i.strokeStyle=z,i.globalAlpha=.65,i.lineWidth=1.4,i.beginPath(),i.arc(0,0,C,0,Math.PI*2),i.stroke(),i.globalAlpha=1,i.fillStyle="#E3E8EC",i.beginPath(),i.arc(0,0,C*.42,0,Math.PI*2),i.fill(),i.fillStyle="#15181A",i.beginPath(),i.arc(0,0,C*.3,0,Math.PI*2),i.fill(),i.strokeStyle=z,i.lineWidth=3;for(let f=0;f<6;f++){let x=f*Math.PI*2/6;i.beginPath(),i.moveTo(Math.cos(x)*C*.4,Math.sin(x)*C*.4),i.lineTo(Math.cos(x)*C*.68,Math.sin(x)*C*.68),i.stroke()}i.fillStyle="#0B0D0E";for(let f=0;f<6;f++){let x=f*Math.PI*2/6+Math.PI/6;i.beginPath(),i.arc(Math.cos(x)*C*.54,Math.sin(x)*C*.54,C*.07,0,Math.PI*2),i.fill()}i.fillStyle="#FF8800",i.beginPath(),i.arc(0,0,C*.12,0,Math.PI*2),i.fill(),i.restore()},ve=S=>{if(!B)return;let F=Math.min(.05,Math.max(.001,(S-_)/1e3||.016));_=S,D+=F,N++%24===0&&E();let C=o(k("drift",.35)),q=o(k("static",.25)),z=o(k("wash",.35)),ye=o(k("magic",.4)),me=o(k("heat",.35)),f=it(a),x=Math.sin(D*(5+C*6))*C*.5,P=f.level*1.5+f.spring*.7;W+=F*(2.1+C*.8+x+P),R+=F*(2.6+C*.75-x*.7+P*1.12);let A=m.width,L=m.height;if(!i){I=requestAnimationFrame(ve);return}i.clearRect(0,0,A,L);let H=i.createLinearGradient(0,0,0,L);H.addColorStop(0,"#171A1D"),H.addColorStop(.48,"#0B0D0E"),H.addColorStop(1,"#121517"),i.fillStyle=H,i.fillRect(0,0,A,L);let ee=i.createRadialGradient(A*.5,L*.54,6,A*.5,L*.54,A*.52);ee.addColorStop(0,`rgba(255,136,0,${.12+z*.18})`),ee.addColorStop(.45,`rgba(74,222,128,${.05+z*.1})`),ee.addColorStop(1,"rgba(0,0,0,0)"),i.fillStyle=ee,i.fillRect(0,0,A,L);let U=A*.075,G=L*.14,re=A*.85,le=L*.72;i.save(),i.shadowColor="rgba(0,0,0,0.65)",i.shadowBlur=16,i.shadowOffsetY=6;let Se=i.createLinearGradient(0,G,0,G+le);Se.addColorStop(0,"#343B41"),Se.addColorStop(.45,"#23272B"),Se.addColorStop(1,"#1A1D20"),i.fillStyle=Se,i.roundRect?(i.beginPath(),i.roundRect(U,G,re,le,14),i.fill()):i.fillRect(U,G,re,le),i.restore(),i.strokeStyle="rgba(255,136,0,0.5)",i.lineWidth=1.5,i.roundRect?(i.beginPath(),i.roundRect(U,G,re,le,14),i.stroke()):i.strokeRect(U,G,re,le);let _e=A*.14,Q=L*.22,ue=A*.72,ne=L*.47;i.fillStyle="rgba(11,13,14,0.85)",i.roundRect?(i.beginPath(),i.roundRect(_e,Q,ue,ne,11),i.fill()):i.fillRect(_e,Q,ue,ne),i.strokeStyle="rgba(74,222,128,0.26)",i.lineWidth=1,i.roundRect?(i.beginPath(),i.roundRect(_e,Q,ue,ne,11),i.stroke()):i.strokeRect(_e,Q,ue,ne);let ge=Q+ne*.5,fe=A*.31,Ee=A*.69,be=Math.min(A*.105,ne*.36),ie=ge+be*.82;if(i.strokeStyle="rgba(120,74,58,0.92)",i.lineWidth=5,i.beginPath(),i.moveTo(fe,ie),i.lineTo(Ee,ie),i.stroke(),i.strokeStyle="rgba(255,136,0,0.25)",i.lineWidth=1,i.beginPath(),i.moveTo(fe,ie-1.5),i.lineTo(Ee,ie-1.5),i.stroke(),i.fillStyle="#A7B0B8",i.roundRect?(i.beginPath(),i.roundRect(A*.5-24,ie+2,48,18,4),i.fill()):i.fillRect(A*.5-24,ie+2,48,18),i.fillStyle="#0B0D0E",i.fillRect(A*.5-14,ie+6,8,8),i.fillRect(A*.5+6,ie+6,8,8),i.fillStyle="#4ADE80",i.beginPath(),i.arc(A*.5,ie+10,2.4,0,Math.PI*2),i.fill(),f.level>.02||f.spring>.05){i.save(),i.globalCompositeOperation="lighter";for(let[T,J]of[[fe,"#FF8800"],[Ee,"#4ADE80"]]){let pe=i.createRadialGradient(T,ge,be*.5,T,ge,be*1.7);pe.addColorStop(0,`rgba(255,255,255,${.08+f.level*.14})`),pe.addColorStop(.5,J),pe.addColorStop(1,"rgba(0,0,0,0)"),i.globalAlpha=.22+f.level*.3+f.spring*.25,i.fillStyle=pe,i.beginPath(),i.arc(T,ge,be*1.8,0,Math.PI*2),i.fill()}i.restore()}Z(fe,ge,be,W,"#FF8800",!0),Z(Ee,ge,be,R,"#4ADE80",!1);let we=Q+ne+8;i.fillStyle="rgba(255,136,0,0.12)",i.fillRect(A*.2,we,A*.6,22),i.strokeStyle="rgba(255,136,0,0.36)",i.lineWidth=1,i.strokeRect(A*.2+.5,we+.5,A*.6-1,21),i.font='700 8px "JetBrains Mono", ui-monospace, monospace',i.textAlign="center",i.textBaseline="middle",i.fillStyle="#FFB259",i.fillText("VHS DREAM \xB7 120 MIN \xB7 STEREO",A*.5,we+11.5);for(let[T,J]of[[U+12,G+12],[U+re-12,G+12],[U+12,G+le-12],[U+re-12,G+le-12]])i.fillStyle="#7B868E",i.beginPath(),i.arc(T,J,2.6,0,Math.PI*2),i.fill(),i.strokeStyle="rgba(11,13,14,0.75)",i.lineWidth=1,i.beginPath(),i.moveTo(T-1.6,J-1),i.lineTo(T+1.6,J+1),i.stroke();i.font='700 11px "JetBrains Mono", ui-monospace, monospace',i.textAlign="left",i.textBaseline="top",i.fillStyle="#4ADE80",i.fillText("\u25B6 PLAY",16,10),i.textAlign="right",i.fillStyle="rgba(248,250,252,0.86)",i.fillText("SP  0:00:00",A-16,10);let Ae=G+D*(42+f.level*90+f.spring*45)%le;i.fillStyle=`rgba(255,255,255,${.035+C*.06+f.level*.06})`,i.fillRect(U,Ae,re,6+C*8),i.fillStyle=`rgba(255,136,0,${.14+C*.14+f.peak*.22})`,i.fillRect(U,Ae+1,re,1.4+f.peak*1.8);let Fe=f.kick>.2?Math.sin(D*90)*f.kick*3:0;for(let T=G+3;T<G+le;T+=5){let J=.5+.5*Math.sin(T*.16+D*(5.5+f.level*7)+f.peak*2);i.fillStyle=`rgba(0,0,0,${(.12+J*.14).toFixed(3)})`,i.fillRect(U+2,T,re-4,1.2),J>.72&&(i.fillStyle=`rgba(74,222,128,${(.05+f.level*.16+f.spring*.12).toFixed(3)})`,i.fillRect(U+2+Fe,T+1.2,re-4,1))}i.fillStyle=`rgba(255,136,0,${(.012+.016*Math.sin(D*8.7)+f.level*.03).toFixed(3)})`,i.fillRect(0,0,A,L);let se=D*26%L,te=i.createLinearGradient(0,se-10,0,se+10);te.addColorStop(0,"rgba(255,255,255,0)"),te.addColorStop(.5,`rgba(255,244,250,${(.05+f.level*.12).toFixed(3)})`),te.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=te,i.fillRect(0,se-10,A,20);let Pe=Math.round(q*130);for(let T=0;T<Pe;T++){let J=U+(Math.sin(T*12.9898+D*41.3)*43758.5453%1+1)%1*re,pe=G+(Math.sin(T*78.233+D*37.7)*24634.6345%1+1)%1*le;i.fillStyle=`rgba(248,250,252,${.16+q*.42})`,i.fillRect(J,pe,T%5===0?2:1.2,1.2)}i.font='700 8px "JetBrains Mono", ui-monospace, monospace',i.textBaseline="bottom",i.textAlign="left",i.fillStyle="#FFB259",i.fillText(`DRIFT ${Math.round(C*100)}% \xB7 MAGIC ${Math.round(ye*100)}%`,16,L-8),i.textAlign="right",i.fillStyle="rgba(74,222,128,0.9)",i.fillText(`WASH ${Math.round(z*100)}% \xB7 HEAT ${Math.round(me*100)}%`,A-16,L-8),I=requestAnimationFrame(ve)};return I=requestAnimationFrame(ve),d.disconnectGui=()=>{B=!1,cancelAnimationFrame(I),a.removeEventListener("wam-automation",y)},d}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{xt as default};
