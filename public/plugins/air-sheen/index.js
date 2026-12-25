var Mt=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,a){return new this(e,r).initialize(a)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let a=await(await fetch(e)).json();return Object.assign(this._descriptor,a),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Ye=Mt,At=e=>{let r=globalThis;class a{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let l=Math.min(this._availableWrite(n,s),t.length),p=Math.min(this._storageCapacity()-s,l),c=l-p;return this._copy(t,0,this.storage,s,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+l)%this._storageCapacity()),l}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let l=!Number.isInteger(t),p=Math.min(this._availableRead(n,s),l?t.length:t);if(l){let c=Math.min(this._storageCapacity()-n,p),d=p-c;this._copy(this.storage,n,t,0,c),this._copy(this.storage,0,t,c,d)}return Atomics.store(this.read_ptr,0,(n+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,l,p){for(let c=0;c<p;c++)s[l+c]=t[n+c]}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=a)}return a},Qe=At,St=e=>{let r=globalThis;class a{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,l=void 0){if(l===void 0?l=a.DefaultArrayCapacity:l=Math.max(l,a.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=n*l;return t.getStorageForCapacity(p,s)}constructor(t,n,s,l,p=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,p===void 0?p=a.DefaultArrayCapacity:p=Math.max(p,a.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=a)}return a},Pt=St;var Vt=e=>{let r=globalThis;class a{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=a.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=a.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=a.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=a.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=a.DefaultExtraBytesPerEvent:s=Math.max(s,a.DefaultExtraBytesPerEvent);let l=(Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,n,s,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,d)=>{let o=0;switch(c){case"wam-automation":o=a.WamAutomationEventBytes;break;case"wam-transport":o=a.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":o=a.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":o=a.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=o,this._encodeEventType[c]=d,this._decodeEventType[d]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,l===void 0?l=a.DefaultExtraBytesPerEvent:l=Math.max(l,a.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(a.WamAutomationEventBytes,a.WamTransportEventBytes,a.WamMidiEventBytes,a.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[n]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(s)?s:-1),l+=8,l}_encode(t){let n=0,{type:s,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,l);let{data:c}=t,d=this._encodeParameterId[c.id],{value:o,normalized:h}=c;this._eventBytesView.setUint16(n,d),n+=2,this._eventBytesView.setFloat64(n,o),n+=8,this._eventBytesView.setUint8(n,h?1:0),n+=1}break;case"wam-transport":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,l);let{data:c}=t,{currentBar:d,currentBarStarted:o,tempo:h,timeSigNumerator:x,timeSigDenominator:m,playing:g}=c;this._eventBytesView.setUint32(n,d),n+=4,this._eventBytesView.setFloat64(n,o),n+=8,this._eventBytesView.setFloat64(n,h),n+=8,this._eventBytesView.setUint8(n,x),n+=1,this._eventBytesView.setUint8(n,m),n+=1,this._eventBytesView.setUint8(n,g?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[s];n=this._writeHeader(p,s,l);let{data:c}=t,{bytes:d}=c,o=0;for(;o<3;)this._eventBytesView.setUint8(n,d[o]),n+=1,o++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:x}=t;p=new TextEncoder().encode(x.instanceId)}else{let{data:x}=t;p=x.bytes}let c=p.length,d=this._eventSizeBytes[s];n=this._writeHeader(d+c,s,l),this._eventBytesView.setUint32(n,c),n+=4;let o=n+c;o>this._eventBytesAvailable&&console.error(`Event requires ${o} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,c).set(p),n+=c}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let d=this._decodeParameterId[l];return{type:n,time:s,data:{id:d,value:p,normalized:c}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getUint8(t);t+=1;let o=this._eventBytesView.getUint8(t);t+=1;let h=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:l,currentBarStarted:p,tempo:c,timeSigNumerator:d,timeSigDenominator:o,playing:h}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],p=0;for(;p<3;)l[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:n,time:s,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(l);if(p.set(new Uint8Array(this._eventBytes,t,l)),t+=l,n==="wam-info"){let d={instanceId:new TextDecoder().decode(p)};return{type:n,time:s,data:d}}else return{type:n,time:s,data:{bytes:p}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,l=0,p=0;for(;p<n;){let c=t[p],d=this._encode(c),o=d.byteLength,h=0;if(s>=o)o===0?l++:h=this._rb.push(d);else break;s-=h,p++}return p-l}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let l=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,l-4);s=this._rb.pop(p),n-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=a)}return a},Je=Vt,Ft=(e,r,...a)=>{let i=`(${r.toString()})(${a.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},X=Ft,Ct=e=>{let r=globalThis;class a{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=a)}return a},Lt=Ct,It=e=>{let r=globalThis,a=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,d,o=0)=>a(c===0&&d===1?p:(p-c)/(d-c)||0,o),n=(p,c,d,o=0)=>c===0&&d===1?i(p,o):i(p,o)*(d-c)+c,s=(p,c,d)=>p>=c&&p<=d;class l{constructor(c,d={}){let{type:o,label:h,defaultValue:x,minValue:m,maxValue:g,discreteStep:A,exponent:w,choices:v,units:_}=d;o===void 0&&(o="float"),h===void 0&&(h=""),x===void 0&&(x=0),v===void 0&&(v=[]),o==="boolean"||o==="choice"?(A=1,m=0,v.length?g=v.length-1:g=1):(m===void 0&&(m=0),g===void 0&&(g=1),A===void 0&&(A=0),w===void 0&&(w=0),_===void 0&&(_=""));let u=`Param config error | ${c}: `;if(m>=g)throw Error(u.concat("minValue must be less than maxValue"));if(!s(x,m,g))throw Error(u.concat("defaultValue out of range"));if(A%1||A<0)throw Error(u.concat("discreteStep must be a non-negative integer"));if(A>0&&(m%1||g%1||x%1))throw Error(u.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(o==="choice"&&!v.length)throw Error(u.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=h,this.type=o,this.defaultValue=x,this.minValue=m,this.maxValue=g,this.discreteStep=A,this.exponent=w,this.choices=v,this.units=_}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return n(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(r.AudioWorkletProcessor){let p=r.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=l)}return l},Rt=It,Bt=e=>{let r=globalThis,a=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,l,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(a),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:l,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:l}=this.info,p=t._tableReferences[s];if(p){let c=p.indexOf(l);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,s].join("_"),p=this._tableKey,{id:c}=this.info;if(l!==p){if(t._tables[l]){let d=t._tableReferences[l];d?d.push(c):t._tableReferences[l]=[c]}else{let d=Math.abs(s);d=Math.pow(3-d,d*(d+2));let o=d===1,h=this._N,x=new Float32Array(h+1);if(o)for(let m=0;m<=h;++m)x[m]=m/h;else for(let m=0;m<=h;++m)x[m]=(m/h)**d;t._tables[l]=x,t._tableReferences[l]=[c]}this._removeTableReference(p),this._skew=s,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(s,l=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,l){if(this.done)return;let p=l-s,c=0,d=this._N-this._n;if(this._discrete||!d)c=p;else{if(d<p&&(c=Math.min(p-d,a),l-=c),l>s)if(this._inverted)for(let o=s;o<l;++o){let h=1-this._table[this._N-++this._n];this.values[o]=this._startValue+h*this._deltaValue}else for(let o=s;o<l;++o){let h=this._table[++this._n];this.values[o]=this._startValue+h*this._deltaValue}c>0&&(s=l,l+=c)}c>0&&(this.values.fill(this._endValue,s,l),this._filled+=c),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let n=r.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Nt=Bt,Tt=e=>{let r=globalThis,{AudioWorkletProcessor:a,webAudioModules:i}=r,t=r.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:l,WamParameterInterpolator:p}=t;class c extends a{constructor(o){super();let{groupId:h,moduleId:x,instanceId:m,useSab:g}=o.processorOptions;if(!x)throw Error("must provide moduleId argument in processorOptions!");if(!m)throw Error("must provide instanceId argument in processorOptions!");this.groupId=h,this.moduleId=x,this.instanceId=m,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!g&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...o){let h=0;for(;h<o.length;)this._eventQueue.push({id:0,event:o[h]}),h++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...o){i.emitEvents(this,...o)}clearEvents(){this._eventQueue=[]}process(o,h,x){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let m=this._getProcessingSlices(),g=0;for(;g<m.length;){let{range:A,events:w}=m[g],[v,_]=A,u=0;for(;u<w.length;)this._processEvent(w[u]),u++;this._interpolateParameterValues(v,_),this._process(v,_,o,h,x),g++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(o=>{let h=this._parameterInfo[o];this._parameterState[o]=new l(this._parameterInfo[o]),this._parameterInterpolators[o]=new p(h,256)})}_configureSab(){let h=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(h),this._eventReader.setParameterIds(h)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:h}})}async _onMessage(o){if(o.data.request){let{id:h,request:x,content:m}=o.data,g={id:h,response:x},A=x.split("/"),w=A[0],v=A[1];if(g.content="error",w==="get")if(v==="parameterInfo"){let{parameterIds:_}=m;_.length||(_=Object.keys(this._parameterInfo));let u={},k=0;for(;k<_.length;){let E=_[k];u[E]=this._parameterInfo[E],k++}g.content=u}else if(v==="parameterValues"){let{normalized:_,parameterIds:u}=m;g.content=this._getParameterValues(_,u)}else v==="state"?g.content=this._getState():v==="compensationDelay"&&(g.content=this.getCompensationDelay());else if(w==="set"){if(v==="parameterValues"){let{parameterValues:_}=m;this._setParameterValues(_,!0),delete g.content}else if(v==="state"){let{state:_}=m;this._setState(_),delete g.content}}else if(w==="add"){if(v==="event"){let{event:_}=m;this._eventQueue.push({id:h,event:_}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(w==="remove"){if(v==="events"){let _=this._eventQueue.map(u=>u.id);this.clearEvents(),g.content=_}}else if(w==="connect"){if(v==="events"){let{wamInstanceId:_,output:u}=m;this._connectEvents(_,u),delete g.content}}else if(w==="disconnect"){if(v==="events"){let{wamInstanceId:_,output:u}=m;this._disconnectEvents(_,u),delete g.content}}else if(w==="initialize"){if(v==="processor")this._initialize(),this._initialized=!0,delete g.content;else if(v==="eventSab"){let{mainToAudioEventSab:_,audioToMainEventSab:u}=m;this._audioToMainEventSab=u,this._mainToAudioEventSab=_;let k=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,k),this._eventReader=new s(n,this._mainToAudioEventSab,k),this._eventSabReady=!0,delete g.content}}this.port.postMessage(g)}else o.data.destroy&&this.destroy()}_onTransport(o){console.error("_onTransport not implemented!")}_onMidi(o){console.error("_onMidi not implemented!")}_onSysex(o){console.error("_onMidi not implemented!")}_onMpe(o){console.error("_onMpe not implemented!")}_onOsc(o){console.error("_onOsc not implemented!")}_setState(o){o.parameterValues&&this._setParameterValues(o.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(o,h){let x={};(!h||!h.length)&&(h=Object.keys(this._parameterState));let m=0;for(;m<h.length;){let g=h[m],A=this._parameterState[g];x[g]={id:g,value:o?A.normalizedValue:A.value,normalized:o},m++}return x}_setParameterValues(o,h){let x=Object.keys(o),m=0;for(;m<x.length;)this._setParameterValue(o[x[m]],h),m++}_setParameterValue(o,h){let{id:x,value:m,normalized:g}=o,A=this._parameterState[x];if(!A)return;g?A.normalizedValue=m:A.value=m;let w=this._parameterInterpolators[x];h?w.setEndValue(A.value):w.setStartValue(A.value)}_interpolateParameterValues(o,h){let x=Object.keys(this._parameterInterpolators),m=0;for(;m<x.length;)this._parameterInterpolators[x[m]].process(o,h),m++}_connectEvents(o,h){i.connectEvents(this.groupId,this.instanceId,o,h)}_disconnectEvents(o,h){if(typeof o>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,o,h)}_getProcessingSlices(){let o="add/event",{currentTime:h,sampleRate:x}=r,m={};this._eventQueueRequiresSort&&(this._eventQueue.sort((_,u)=>_.event.time-u.event.time),this._eventQueueRequiresSort=!1);let g=0;for(;g<this._eventQueue.length;){let{id:_,event:u}=this._eventQueue[g],k=u.time-h,E=k>0?Math.round(k*x):0;if(E<this._samplesPerQuantum)m[E]?m[E].push(u):m[E]=[u],_?this.port.postMessage({id:_,response:o}):this._eventSabReady?this._eventWriter.write(u):this.port.postMessage({event:u}),this._eventQueue.shift(),g=-1;else break;g++}let A=[],w=Object.keys(m);w[0]!=="0"&&(w.unshift("0"),m[0]=[]);let v=w.length-1;for(g=0;g<w.length;){let _=w[g],u=parseInt(_),k=g<v?parseInt(w[g+1]):this._samplesPerQuantum;A.push({range:[u,k],events:m[_]}),g++}return A}_processEvent(o){switch(o.type){case"wam-automation":this._setParameterValue(o.data,!0);break;case"wam-transport":this._onTransport(o.data);break;case"wam-midi":this._onMidi(o.data);break;case"wam-sysex":this._onSysex(o.data);break;case"wam-mpe":this._onMpe(o.data);break;case"wam-osc":this._onOsc(o.data);break;default:break}}_process(o,h,x,m,g){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Dt=Tt,ue=Qe(),ge=Je(),Xe=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:a}=e;await X(a,Qe,r),await X(a,Je,r),await X(a,Pt,r),await X(a,Lt,r),await X(a,Rt,r),await X(a,Nt,r),await X(a,Dt,r)}constructor(e,r){let{audioContext:a,groupId:i,moduleId:t,instanceId:n}=e;r.processorOptions={groupId:i,moduleId:t,instanceId:n,...r.processorOptions},super(a,t,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let a="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",a=this._generateMessageId();return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,a)}removeEventListener(e,r,a){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,a)}scheduleEvents(...e){let r=0,a=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<a;){let i=e[r],t="add/event",n=this._generateMessageId(),s=!1;new Promise((l,p)=>{this._pendingResponses[n]=l,this._pendingEvents[n]=()=>{s||p()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(l=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(l=>{delete this._pendingResponses[n]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,r){let a="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let a="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:a,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(a=>{this._pendingResponses[r]=a,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:a,event:i,eventSab:t}=r;if(a){let{id:n,content:s}=r,l=this._pendingResponses[n];l&&(delete this._pendingResponses[n],l(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=ge.getStorageForEventCapacity(ue,n),this._audioToMainEventSab=ge.getStorageForEventCapacity(ue,n),this._eventWriter=new ge(ue,this._mainToAudioEventSab,s),this._eventReader=new ge(ue,this._audioToMainEventSab,s);let l="initialize/eventSab",p=this._generateMessageId();new Promise((c,d)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(o=>{this._onEvent(o)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var H=e=>Math.max(0,Math.min(1,e)),Z=(e,r,a)=>e<r?r:e>a?a:e;function de(e,r){if(typeof document>"u")return null;let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=r,(document.head||document.documentElement).appendChild(a)),a}function te(e,r){if(!Number.isFinite(r))return 0;let a=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=l=>a===0?l:Math.pow(l,Math.pow(1.5,-a));if(i===0&&t===1)return H(n(r));let s=(r-i)/(t-i||1);return H(n(Number.isFinite(s)?s:0))}function he(e,r){let a=H(r),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=d=>i===0?d:Math.pow(d,Math.pow(1.5,i)),l=t===0&&n===1?s(a):s(a)*(n-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=l;return p>0&&(c=t+Math.round((l-t)/p)*p),Z(c,t,n)}function Ze(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-p)]??String(Math.round(r))}let a=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-a,n=Math.abs(r),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let l=r.toFixed(s);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function zt(e,r,a){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:a,normalized:!1}})).catch(()=>{})}function Be(e){let r=document.createElement("span");return r.textContent=e,r}var De=`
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
`,et={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ce="#FF8800",lt="#FFB259",fe="#4ADE80";function ae(e,r,a,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*a,y:r+Math.sin(t)*a}}function pt(e,r,a,i,t){let n=ae(e,r,a,i),s=ae(e,r,a,t),l=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${a} ${a} 0 ${l} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Wt(e,r,a,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=et[e]||et.obsidian,l=-135+H(t)*270,p=ae(50,50,39.6,l),c=ae(50,50,45.2,l),d=[];for(let o=0;o<=12;o++){let h=-135+270*o/12,x=o%2===0,m=ae(50,50,x?45.5:46.2,h),g=ae(50,50,x?49:48.2,h);d.push(`<line x1="${m.x.toFixed(2)}" y1="${m.y.toFixed(2)}" x2="${g.x.toFixed(2)}" y2="${g.y.toFixed(2)}" stroke="rgba(210,218,224,${x?.7:.36})" stroke-width="${x?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${ce}"/>
        <stop offset="62%" stop-color="${lt}"/>
        <stop offset="100%" stop-color="${fe}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${d.join("")}</g>
    <path d="${pt(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${fe}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${fe}"/>
    </g>
  `,n}var $t="riffbox-studio",Ht=3,xe="kv",me=null;function ct(){return me||(me=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,a=i=>{r||(r=!0,e(i))};try{let i=indexedDB.open($t,Ht);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>a(i.result),i.onerror=()=>a(null),i.onblocked=()=>a(null),window.setTimeout(()=>a(null),3e3)}catch{a(null)}}),me)}function ze(e){return`pluginUserPresets:${e}`}function dt(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[a,i]of Object.entries(e)){let t=Number(i);a&&Number.isFinite(t)&&(r[a]=t)}return r}function ut(e){if(!Array.isArray(e))return[];let r=[],a=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let l=typeof n.id=="string"&&n.id?n.id:`p${i}`,p=l,c=1;for(;a.has(p);)c+=1,p=`${l}-${c}`;a.add(p);let d=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();r.push({id:p,name:s,createdAt:d,values:dt(n.values)})}return r}function gt(e){return`riffbox:${ze(e)}`}function Le(e){try{let r=window.localStorage.getItem(gt(e));return r?ut(JSON.parse(r)):[]}catch{return[]}}function be(e,r){try{return window.localStorage.setItem(gt(e),JSON.stringify(r)),!0}catch{return!1}}async function Ot(e){let r=await ct();return r?new Promise(a=>{try{let i=r.transaction(xe,"readonly").objectStore(xe).get(ze(e));i.onsuccess=()=>a(ut(i.result)),i.onerror=()=>a(Le(e))}catch{a(Le(e))}}):Le(e)}async function Gt(e,r){let a=await ct();return a?new Promise(i=>{try{let t=a.transaction(xe,"readwrite");t.objectStore(xe).put(JSON.parse(JSON.stringify(r)),ze(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(be(e,r)),t.onabort=()=>i(be(e,r))}catch{i(be(e,r))}}):be(e,r)}var tt=new WeakMap,le=null,rt=0;function Ut(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=le;return r&&!r.node?(r.node=e,tt.set(e,r),le=null,r):tt.get(e)??null}function qt(e,r){if(!e)return;let a=Ut(e);a&&a.addControl(r)}function jt(e){let r=[],a=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();a.has(n)||(a.add(n),r.push({name:t,values:dt(i.values)}))}return!a.has("init")&&!a.has("default")&&r.unshift({name:"Init",values:{}}),r}function Kt(e,r,a){let i=(a.presetId||a.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=jt(a.presets),n=[],s=[],l="__custom",p=!1,c=!1,d="",o=document.createElement("div");o.className="pp-wgk-presetbar",o.setAttribute("role","group"),o.setAttribute("aria-label","Plugin presets");let h=document.createElement("button");h.type="button",h.className="pp-wgk-preset-arrow pp-wgk-preset-prev",h.textContent="\u25C0",h.title="Previous preset",h.setAttribute("aria-label","Previous preset");let x=document.createElement("button");x.type="button",x.className="pp-wgk-preset-arrow pp-wgk-preset-next",x.textContent="\u25B6",x.title="Next preset",x.setAttribute("aria-label","Next preset");let m=document.createElement("span");m.className="pp-wgk-preset-pick";let g=document.createElement("select");g.className="pp-wgk-preset-select",g.setAttribute("aria-label","Preset"),g.title="Choose a factory or user preset",m.appendChild(g);let A=document.createElement("button");A.type="button",A.className="pp-wgk-preset-save",A.textContent="+ Save",A.title="Save the current knob positions as a custom preset",A.setAttribute("aria-label","Save current settings as a custom preset"),o.append(h,m,x,A);let w=document.createElement("form");w.className="pp-wgk-preset-form",w.hidden=!0;let v=document.createElement("input");v.type="text",v.className="pp-wgk-preset-input",v.maxLength=32,v.placeholder="Preset name",v.setAttribute("aria-label","New preset name"),v.autocomplete="off",v.spellcheck=!1;let _=document.createElement("button");_.type="submit",_.className="pp-wgk-preset-confirm",_.textContent="Save";let u=document.createElement("button");u.type="button",u.className="pp-wgk-preset-cancel",u.textContent="Cancel",w.append(v,_,u),r.append(o,w);let k=()=>[...t.map((f,y)=>({key:`f:${y}`,kind:"factory",name:f.name,values:f.values})),...n.map(f=>({key:`u:${f.id}`,kind:"user",name:f.name,values:f.values}))],E=()=>{let f=new Set,y=[];for(let S of s)f.has(S.paramId)||(f.add(S.paramId),y.push(S));return y},F=()=>{let f={};for(let y of E()){let S=y.getValue();Number.isFinite(S)&&(f[y.paramId]=S)}return f},L=(f,y)=>Object.prototype.hasOwnProperty.call(f,y.paramId)&&Number.isFinite(f[y.paramId])?f[y.paramId]:y.defaultValue,N=f=>{let y=E();if(y.length===0)return!1;for(let S of y){let C=S.getValue(),B=L(f.values,S);if(!Number.isFinite(C)||Math.abs(C-B)>Math.max(1e-4,Math.abs(B)*5e-4))return!1}return!0},V=()=>{let f=JSON.stringify([t.map(y=>y.name),n.map(y=>[y.id,y.name])]);if(f!==d){d=f,g.innerHTML="";let y=document.createElement("option");y.value="__custom",y.textContent="Custom",y.disabled=!0,g.appendChild(y);let S=document.createElement("optgroup");S.label="Factory Presets",t.forEach((B,z)=>{let j=document.createElement("option");j.value=`f:${z}`,j.textContent=B.name,S.appendChild(j)}),g.appendChild(S);let C=document.createElement("optgroup");if(C.label="User Saved Presets",n.length===0){let B=document.createElement("option");B.value="__none",B.textContent="No saved presets yet",B.disabled=!0,C.appendChild(B)}else n.forEach(B=>{let z=document.createElement("option");z.value=`u:${B.id}`,z.textContent=B.name,C.appendChild(z)});g.appendChild(C)}g.value=l,g.value!==l&&(g.value="__custom")},M=()=>{if(c||p)return;let y=k().find(S=>N(S));l=y?y.key:"__custom",V()},b=(f,y,S)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:f,presetKind:y,values:{...S}}}))}catch{}},P=f=>{c=!0;try{let y=new Map;for(let S of E())y.set(S.paramId,L(f.values,S));for(let S of s){let C=y.get(S.paramId);if(C!==void 0)try{S.apply(C)}catch{}}}finally{c=!1}l=f.key,V(),b(f.name,f.kind,F())},T=f=>{let y=k();if(y.length===0)return;let S=y.findIndex(z=>z.key===l),C=S<0?f>0?0:y.length-1:(S+f+y.length)%y.length;P(y[C]);let B=g.value;g.value=B};h.addEventListener("click",()=>T(-1)),x.addEventListener("click",()=>T(1)),g.addEventListener("change",()=>{let f=k().find(y=>y.key===g.value);f?P(f):V()});let G="",I=()=>{let f=k().find(S=>S.key===l),y=`My Preset ${n.length+1}`;f&&f.name.toLowerCase()!=="init"&&(y=`${f.name} Custom`),n.some(S=>S.name.toLowerCase()===y.toLowerCase())&&(y=`My Preset ${n.length+1}`),G=y,v.value=y,w.hidden=!1,window.setTimeout(()=>{try{v.focus({preventScroll:!0}),v.select()}catch{}},0)},R=()=>{w.hidden=!0},D=(f,y)=>{A.textContent=f,A.dataset.state=y?"saved":"error",window.setTimeout(()=>{p||(A.textContent="+ Save",delete A.dataset.state)},1300)},U=async()=>{let f=v.value.trim().slice(0,32)||G||`My Preset ${n.length+1}`,y=F(),S=n.find(z=>z.name.toLowerCase()===f.toLowerCase()),C="";if(S)S.values=y,S.createdAt=Date.now(),C=`u:${S.id}`;else{rt+=1;let z=`p${Date.now().toString(36)}${rt.toString(36)}`;n.push({id:z,name:f,values:y,createdAt:Date.now()}),C=`u:${z}`}let B=await Gt(i,n);p||(R(),l=C,V(),D(B?"Saved":"Save failed",B),b(f,"user",y))};A.addEventListener("click",()=>{if(!w.hidden){R();return}I()}),u.addEventListener("click",()=>{R();try{A.focus({preventScroll:!0})}catch{}}),v.addEventListener("keydown",f=>{f.key==="Escape"&&(f.preventDefault(),R())}),w.addEventListener("submit",f=>{f.preventDefault(),U()});let q=()=>{window.setTimeout(M,0)};e.addEventListener("pointerup",q),e.addEventListener("keyup",q),e.addEventListener("wheel",()=>window.setTimeout(M,30),{passive:!0});let Y={node:null,element:o,addControl:f=>{s.push(f)}};return le=Y,V(),(async()=>{let f=await Ot(i);if(p)return;n=f;let y=k();l.startsWith("u:")&&!y.some(S=>S.key===l)&&(l="__custom"),V(),M()})(),{element:o,destroy:()=>{p=!0,le===Y&&(le=null),e.removeEventListener("pointerup",q),e.removeEventListener("keyup",q)}}}function ht(e){de("pp-wgk-base",De);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let d of["tl","tr","bl","br"]){let o=document.createElement("span");o.className=`pp-wgk-screw pp-wgk-screw--${d}`,r.appendChild(o)}let a=document.createElement("div");a.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let d=document.createElement("span");d.className="pp-wgk-kicker",d.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(d)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),a.appendChild(i),e.subtitle){let d=Be(e.subtitle);d.className="pp-wgk-subtitle",a.appendChild(d)}let l=Kt(r,a,e);r.appendChild(a);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,r.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",r.appendChild(c),{root:r,body:c,header:a,titleEl:t,taglineEl:p,presetBar:l.element}}function mt(e=""){de("pp-wgk-base",De);let r=document.createElement("div");return r.className=`pp-wgk-panel${e?` ${e}`:""}`,r}var Ie=0;function Yt(e,r,a){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&a(t)})}function Qt(e,r,a){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:a}}))}catch{}}function We(e,r,a,i={}){de("pp-wgk-base",De),Ie+=1;let t={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Ie}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||ce,s=i.size||70,l=i.cap||"obsidian",p=i.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":lt),c=t.label||t.id,d=document.createElement("div");if(d.className="pp-wgk-knob",d.style.setProperty("--wgk-knob-size",`${s}px`),d.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let b=Be(c.toUpperCase());b.className="pp-wgk-knob-label",b.title=c,d.appendChild(b)}let o=document.createElement("div");o.className="pp-wgk-knob-stage",o.tabIndex=0,o.setAttribute("role","slider"),o.setAttribute("aria-label",c);let h=te(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),x=Wt(l,n,p,Ie,h);o.appendChild(x),d.appendChild(o);let m=null;i.showValue!==!1&&(m=Be(""),m.className="pp-wgk-knob-value",d.appendChild(m));let g=x.querySelector(".pp-wgk-knob-arc"),A=x.querySelector(".pp-wgk-knob-arc-glow"),w=x.querySelector(".pp-wgk-knob-pointer"),v=document.createElement("span");v.className="pp-wgk-knob-aura",v.setAttribute("aria-hidden","true"),o.insertBefore(v,x),e&&ar(e,d,o,A,g,n);let _=Number(t.minValue),u=Number(t.maxValue),k=Number(t.defaultValue),E=he(t,te(t,Number.isFinite(a)?a:k)),F=()=>{let b=te(t,E),P=-135+b*270;if(g&&A)if(b>.004){let T=pt(50,50,41.5,-135,P);g.setAttribute("d",T),A.setAttribute("d",T),g.style.opacity="1",A.style.opacity="0.7"}else g.setAttribute("d",""),A.setAttribute("d","");w&&w.setAttribute("transform",`rotate(${P.toFixed(2)} 50 50)`),m&&(m.textContent=Ze(t,E)),o.setAttribute("aria-valuemin",String(_)),o.setAttribute("aria-valuemax",String(u)),o.setAttribute("aria-valuenow",String(E)),o.setAttribute("aria-valuetext",Ze(t,E))},L=(b,P=!1)=>{if(!Number.isFinite(b))return;let T=he(t,te(t,b));if(!P&&Math.abs(T-E)<1e-12){F();return}E=T,F(),P&&(i.onInput?i.onInput(E):zt(e,t.id,E),Qt(d,t.id,E))},N=(b,P=!1)=>L(he(t,H(b)),P),V=null;o.addEventListener("pointerdown",b=>{if(!(b.button!==void 0&&b.button!==0)){V={pointerId:b.pointerId,startY:b.clientY,startNorm:te(t,E)};try{o.setPointerCapture(b.pointerId)}catch{}o.style.cursor="grabbing",o.focus({preventScroll:!0}),b.preventDefault()}}),o.addEventListener("pointermove",b=>{if(!V||V.pointerId!==b.pointerId)return;let P=b.shiftKey?480:150;N(V.startNorm+(V.startY-b.clientY)/P,!0)});let M=b=>{!V||b&&V.pointerId!==b.pointerId||(V=null,o.style.cursor="ns-resize")};return o.addEventListener("pointerup",M),o.addEventListener("pointercancel",M),o.addEventListener("lostpointercapture",M),o.addEventListener("wheel",b=>{b.preventDefault();let P=te(t,E),T=(b.deltaY<0?1:-1)*(b.shiftKey?.008:.025);N(P+T,!0)},{passive:!1}),o.addEventListener("dblclick",()=>L(k,!0)),o.addEventListener("keydown",b=>{let P=te(t,E);if(b.key==="ArrowUp"||b.key==="ArrowRight")P+=b.shiftKey?.1:.02;else if(b.key==="ArrowDown"||b.key==="ArrowLeft")P-=b.shiftKey?.1:.02;else if(b.key==="PageUp")P+=.1;else if(b.key==="PageDown")P-=.1;else if(b.key==="Home")P=0;else if(b.key==="End")P=1;else return;b.preventDefault(),N(P,!0)}),e&&qt(e,{paramId:t.id,getValue:()=>E,apply:b=>L(b,!0),defaultValue:k}),Yt(d,t.id,b=>L(b,!1)),F(),{el:d,info:t,getValue:()=>E,setValue:L,setFromCode:b=>{Number.isFinite(b)&&(E=he(t,te(t,b)),F())}}}var re=32,K=64,at=new WeakMap;function Jt(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function nt(e,r=0,a=1){let i=Number(e);return Number.isFinite(i)?Z(i,r,a):r}function it(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(re),wave:new Float32Array(K),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Xt(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,a=null;try{if(r&&typeof r.getAnalyser=="function"){let i=r.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(a=i)}}catch{}if(!a)try{let i=r&&r.context;if(i&&typeof i.createAnalyser=="function"&&typeof r.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,r.connect(t),a=t}}catch{a=null}if(a){e.analyser=a;try{e.freq=new Uint8Array(a.frequencyBinCount),e.timeBytes=new Uint8Array(a.fftSize),e.timeFloat=new Float32Array(a.fftSize)}catch{e.analyser=null}}}function Zt(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let a=e.node,i=null;try{a&&typeof a.getMeterState=="function"&&(i=a.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of s){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of l){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(n=Math.max(n,Math.min(1.5,c)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=nt(t),e.meterPeak=nt(n)}function er(e,r){let a=e.state;if(e.lastSample>0&&r-e.lastSample<5)return a;let i=e.lastSample>0?Z((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,Xt(e),Zt(e,r);let t=0,n=0,s=0,l=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let w=e.timeFloat,v=0,_=0;for(let k=0;k<w.length;k++){let E=w[k];v+=E*E;let F=E<0?-E:E;F>_&&(_=F)}t=Math.sqrt(v/Math.max(1,w.length)),n=_;let u=Math.max(1,Math.floor(w.length/K));for(let k=0;k<K;k++)a.wave[k]=Z(w[Math.min(w.length-1,k*u)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let w=e.timeBytes,v=0,_=0;for(let k=0;k<w.length;k++){let E=(w[k]-128)/128;v+=E*E;let F=E<0?-E:E;F>_&&(_=F)}t=Math.sqrt(v/Math.max(1,w.length)),n=_;let u=Math.max(1,Math.floor(w.length/K));for(let k=0;k<K;k++)a.wave[k]=Z(((w[Math.min(w.length-1,k*u)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let w=e.freq.length,v=Math.max(2,Math.floor(w*.06)),_=Math.max(v+1,Math.floor(w*.28)),u=Math.max(_+1,Math.floor(w*.82)),k=(E,F)=>{let L=0,N=Math.min(w,F);for(let V=E;V<N;V++)L+=e.freq[V];return N>E?L/(N-E)/255:0};s=k(1,v),l=k(v,_),p=k(_,u);for(let E=0;E<re;E++){let F=E/re,L=(E+1)/re,N=Math.max(1,Math.floor(1+Math.pow(F,1.8)*(w-2))),V=Math.max(N+1,Math.floor(1+Math.pow(L,1.8)*(w-2))),M=0;for(let b=N;b<Math.min(w,V);b++)M=Math.max(M,e.freq[b]);a.spectrum[E]=Math.pow(M/255,.82)}}}catch{}let d=H(Math.max(t*2.8,e.meterLevel));n=H(Math.max(n*1.35,e.meterPeak,d*.82));let o=d>.014||n>.03;if(!c)for(let w=0;w<re;w++){let v=o?n*Math.pow(1-w/re,.8)*(.55+.45*Math.sin(r*.004+w*.7)):0;a.spectrum[w]+=(Math.max(0,v)-a.spectrum[w])*.25}let h=Z(i*28,.05,.7),x=Z(i*6.5,.02,.25);a.level+=(d-a.level)*(d>a.level?h:x),a.rms=t,a.peak=Math.max(n,a.peak*Math.exp(-i*5.2)),a.bass+=(H(s*1.25)-a.bass)*(s>a.bass?.45:.16),a.mid+=(H(l*1.2)-a.mid)*(l>a.mid?.45:.16),a.high+=(H(p*1.35)-a.high)*(p>a.high?.45:.16),a.active=o,a.time=r/1e3,e.slowLevel+=(d-e.slowLevel)*(d>e.slowLevel?.12:.045);let m=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let g=H(Math.max(m*2.2,(n-e.slowLevel*.55)*1.15));a.transient=g,g>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,g*1.15)),e.springVel+=g*6.5),e.kick*=Math.exp(-i*4.8);let A=o?a.level*.55+a.peak*.65:0;return e.springVel+=(A-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),a.spring=e.spring,a.kick=H(Math.max(e.kick,e.spring*.55)),a}function tr(e){if(!e||typeof e!="object"&&typeof e!="function"){let a=it(e);return a.triedAnalyser=!0,a}let r=at.get(e);return r||(r=it(e),at.set(e,r)),r}function st(e){let r=tr(e);return er(r,Jt())}var oe=[],rr=new WeakMap,ot=new WeakMap,Ne=new WeakMap,pe=0,we=0;function ar(e,r,a,i,t,n){oe.push({node:e,el:r,stage:a,glowEl:i,arcEl:t,accent:n,deadFrames:0}),lr()}function nr(e){let r=(e||ce).trim(),a=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(a){let t=a[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Re(e,r){let[a,i,t]=nr(e);return`rgba(${a},${i},${t},${H(r).toFixed(3)})`}function ir(e,r){if(!e||ot.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let a=e.parentNode;if(!a)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",a.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(K),new Float32Array(K),new Float32Array(K)],deadFrames:0};r.overlayList.push(n),ot.set(e,n)}function sr(e,r,a,i){let t=Ne.get(e);return t?t.node=r:(t={node:r,accent:a,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Ne.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ir(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function or(e,r,a){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,l=t.height;n.clearRect(0,0,s,l);let p=a/1e3,c=r.level,d=r.peak,o=Math.min(1.4,r.spring),h=H(c*.62+o*.48+d*.18),x=ce;e.trails.pop();let m=new Float32Array(K);for(let k=0;k<K;k++){let E=r.wave[k]||0,F=Math.sin(p*2.2+k*.36)*.14+Math.sin(p*3.7+k*.91)*.05;m[k]=E*(.35+d*.9+o*.35)+F*(r.active?.25:.55)}e.trails.unshift(m),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let g=l*.58,A=l*(.04+Math.min(.14,h*.1+d*.055));for(let k=e.trails.length-1;k>=0;k--){let E=e.trails[k],F=(.1+h*.32)*(1-k*.3);n.beginPath();for(let L=0;L<K;L++){let N=L/(K-1)*s,V=g+E[L]*A;L===0?n.moveTo(N,V):n.lineTo(N,V)}n.strokeStyle=Re(x,F),n.lineWidth=Math.max(.7,(.8+h*1.35)*(1-k*.2)*(s/480)),n.lineJoin="round",n.shadowColor=x,n.shadowBlur=4+d*8+o*5,n.stroke()}let w=re,v=Math.max(1,s*.0035),_=Math.max(1.2,(s-v*(w-1))/w-v),u=l*(.06+Math.min(.2,h*.15+o*.06));for(let k=0;k<w;k++){let E=r.spectrum[k]||0;!r.active&&E<.01&&(E=.05+.05*Math.max(0,Math.sin(p*2.4+k*.55)));let F=Math.pow(H(E),.85)*(.35+h*.75),L=Math.max(1,F*u),N=k*(_+v),V=n.createLinearGradient(0,l,0,l-L);V.addColorStop(0,Re(ce,.08+h*.18)),V.addColorStop(.65,Re(fe,.2+h*.3)),V.addColorStop(1,`rgba(74,222,128,${(.16+h*.42).toFixed(3)})`),n.fillStyle=V,n.shadowColor=x,n.shadowBlur=2+d*5,n.fillRect(N,l-L,_,L)}n.restore()}function Te(e){pe=0;let r=!1;for(let a=oe.length-1;a>=0;a--){let i=oe[a];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&oe.splice(a,1);continue}i.deadFrames=0,r=!0;let t=i.el.closest(".pp-wgk");t&&sr(t,i.node,i.accent,e);let n=st(i.node),s=H(n.level*.52+n.peak*.42+n.kick*.55),l=Z(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",l.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=Z(.28+n.level*.32+l*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${i.accent})`:"")}oe.forEach(a=>{if(!a.el.isConnected)return;let i=a.el.closest(".pp-wgk");if(!i)return;let t=Ne.get(i);if(!t)return;let n=st(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(r=!0,or(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let l=rr.get(s);if(!l)continue;let p=Number(s.dataset.ppSet||"0");e-p>160&&l.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",H(n.level*.5+n.kick*.7).toFixed(3))}}),r?(we=0,pe=requestAnimationFrame(Te)):(we+=1,we<40&&(pe=requestAnimationFrame(Te)))}function lr(){typeof requestAnimationFrame=="function"&&(pe||(we=0,pe=requestAnimationFrame(Te)))}var bt={identifier:"com.riffbox.wam.air-sheen",name:"PocketProd Air Sheen",vendor:"PocketProd.",description:"Dual-band high-frequency harmonic exciter with large Mid Air and High Air presence knobs plus Trim.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["effect","exciter","air","presence","high frequency","vocal","fresh air","sheen"],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!1,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},pr=e=>{let r=globalThis,a=r.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=a,n=Math.PI,s=(c,d,o)=>c<d?d:c>o?o:c,l=c=>c>1?1+Math.tanh(c-1)*.15:c<-1?-1-Math.tanh(-c-1)*.15:c;class p extends i{constructor(d){super(d),this._blocks=0}_generateWamParameterInfo(){return{midAir:new t("midAir",{type:"float",label:"Mid Air",defaultValue:.45,minValue:0,maxValue:1,units:""}),highAir:new t("highAir",{type:"float",label:"High Air",defaultValue:.35,minValue:0,maxValue:1,units:""}),trim:new t("trim",{type:"float",label:"Trim",defaultValue:0,minValue:-12,maxValue:12,units:"dB"})}}_initialize(){super._initialize();let d=r.sampleRate||48e3;this._sr=d;let o=(x,m)=>{let g=Math.tan(n*x/d),A=1/m,w=1/(1+g*(g+A)),v=g*w;return{a1:w,a2:v,a3:g*v,k:A}},h=.7071;this._fHpMid=o(1800,h),this._fLpMid=o(6500,h),this._fHpHigh=o(6500,h),this._hpL1=0,this._hpL2=0,this._lpL1=0,this._lpL2=0,this._hhL1=0,this._hhL2=0,this._hpR1=0,this._hpR2=0,this._lpR1=0,this._lpR2=0,this._hhR1=0,this._hhR2=0,this._prevMidL=0,this._prevMidR=0,this._prevHighL=0,this._prevHighR=0,this._meter={mid:0,high:0},this._blocks=0}_process(d,o,h,x){let m=h[0],g=x[0];if(!g||g.length===0)return;let A=this._parameterInterpolators,w=Q=>A[Q].values[d],v=s(w("midAir"),0,1),_=s(w("highAir"),0,1),u=s(w("trim"),-12,12),k=Math.pow(10,u/20),E=2+v*9,F=2+_*9,L=v*.58,N=_*.58,V=!!(m&&m.length>0),M=V?m.length:0,b=V?m[0]:null,P=V&&M>1?m[1]:b,T=g[0],G=g.length>1?g[1]:null,I=this._fHpMid,R=this._fLpMid,D=this._fHpHigh,U=this._hpL1,q=this._hpL2,Y=this._lpL1,J=this._lpL2,f=this._hhL1,y=this._hhL2,S=this._hpR1,C=this._hpR2,B=this._lpR1,z=this._lpR2,j=this._hhR1,ne=this._hhR2,ve=this._prevMidL,ye=this._prevMidR,_e=this._prevHighL,Ee=this._prevHighR,Me=0,Ae=0,ee=Q=>Math.tanh(Q*1.05);for(let Q=d;Q<o;Q++){let Se=b?b[Q]:0,He=P?P[Q]:Se,ie=Number.isFinite(Se)?Se:0,se=Number.isFinite(He)?He:0,W=ie-q,O=I.a1*U+I.a2*W,$=q+I.a2*U+I.a3*W;U=2*O-U,q=2*$-q,W=ie-I.k*O-$-J,O=R.a1*Y+R.a2*W,$=J+R.a2*Y+R.a3*W,Y=2*O-Y,J=2*$-J;let Oe=$;W=ie-y,O=D.a1*f+D.a2*W,$=y+D.a2*f+D.a3*W,f=2*O-f,y=2*$-y;let Ge=ie-D.k*O-$;W=se-C,O=I.a1*S+I.a2*W,$=C+I.a2*S+I.a3*W,S=2*O-S,C=2*$-C,W=se-I.k*O-$-z,O=R.a1*B+R.a2*W,$=z+R.a2*B+R.a3*W,B=2*O-B,z=2*$-z;let Ue=$;W=se-ne,O=D.a1*j+D.a2*W,$=ne+D.a2*j+D.a3*W,j=2*O-j,ne=2*$-ne;let qe=se-D.k*O-$;Me=Math.max(Me,Math.abs(Oe),Math.abs(Ue)),Ae=Math.max(Ae,Math.abs(Ge),Math.abs(qe));let Pe=Oe*E,Ve=Ue*E,ft=ee(.5*(ve+Pe)),wt=ee(Pe),xt=ee(.5*(ye+Ve)),kt=ee(Ve);ve=Pe,ye=Ve;let Fe=Ge*F,Ce=qe*F,vt=ee(.5*(_e+Fe)),yt=ee(Fe),_t=ee(.5*(Ee+Ce)),Et=ee(Ce);_e=Fe,Ee=Ce;let je=l((ie+.5*(ft+wt)*L+.5*(vt+yt)*N)*k),Ke=l((se+.5*(xt+kt)*L+.5*(_t+Et)*N)*k);T[Q]=Number.isFinite(je)?je:0,G&&(G[Q]=Number.isFinite(Ke)?Ke:0)}if(this._hpL1=U,this._hpL2=q,this._lpL1=Y,this._lpL2=J,this._hhL1=f,this._hhL2=y,this._hpR1=S,this._hpR2=C,this._lpR1=B,this._lpR2=z,this._hhR1=j,this._hhR2=ne,this._prevMidL=ve,this._prevMidR=ye,this._prevHighL=_e,this._prevHighR=Ee,this._meter.mid=this._meter.mid*.74+Math.min(1,Me*2.5)*.26,this._meter.high=this._meter.high*.74+Math.min(1,Ae*3)*.26,this._blocks++,this._blocks>=5){this._blocks=0;try{this.port.postMessage({__ppMeter:{mid:this._meter.mid,high:this._meter.high}})}catch{}}}}return a.PocketProdAirSheenProcessor||(a.PocketProdAirSheenProcessor=p,r.registerProcessor(e,p)),p},ke=class extends Xe{static async addModules(r,a){await super.addModules(r,a),await X(r.audioWorklet,pr,a)}constructor(r){super(r,{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}}),this._meterState={mid:0,high:0},this.port.addEventListener("message",a=>{let i=a.data;i&&i.__ppMeter&&(this._meterState=i.__ppMeter)})}getMeterState(){return this._meterState}async setParameterValues(r){await super.setParameterValues(r);for(let a of Object.keys(r))this._onEvent({type:"wam-automation",data:r[a]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let a of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[a]})}},$e=class extends Ye{constructor(r,a){super(r,a),Object.assign(this._descriptor,bt)}async createAudioNode(){await ke.addModules(this.audioContext,this.moduleId);let r=new ke(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,a={},i={};try{let[M,b]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);a=M||{},i=b||{}}catch(M){console.warn("Air Sheen GUI could not read parameters",M)}let t=new Map;for(let M of Object.values(a)){if(!M||typeof M!="object")continue;let b=typeof M.id=="string"&&M.id?M.id:"";b&&t.set(b,{...M,id:b})}let n=M=>{let b=i[M]?.value;return Number.isFinite(b)?b:t.get(M)?.defaultValue??0},s=M=>Math.max(0,Math.min(1,Number.isFinite(M)?M:0)),l=ht({title:"Air Sheen",subtitle:"PEARL AIR BAND",tagline:"Pearl-white and ice-blue faceplate with oversized Mid Air and High Air dual-concentric dials.",accent:"#0ea5e9",variant:"silver",screws:!0,presetId:bt.identifier,presets:[{name:"Silk Top",values:{midAir:.35,highAir:.25,trim:0}},{name:"Crisp Vocal",values:{midAir:.6,highAir:.45,trim:-1}},{name:"Sparkle Master",values:{midAir:.5,highAir:.7,trim:-2}},{name:"Dark Dehaze",values:{midAir:.65,highAir:.15,trim:0}},{name:"Air Lift",values:{midAir:.8,highAir:.85,trim:-3}},{name:"Vocal Air & Presence",values:{midAir:.75,highAir:.5,trim:-1.5}},{name:"Lo-Fi Revival",values:{midAir:.55,highAir:.6,trim:.5}}]}),p=l.root,c=l.body;p.style.background="radial-gradient(120% 100% at 18% 0%, rgba(255,255,255,0.98), transparent 56%), radial-gradient(100% 90% at 86% 8%, rgba(125,211,252,0.5), transparent 58%), linear-gradient(160deg, #fbffff 0%, #e2f1fb 40%, #c3ddee 76%, #a9c9de 100%)",p.style.borderColor="rgba(14,116,144,0.24)",p.style.boxShadow="inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -2px 4px rgba(23,68,104,0.24), 0 10px 24px rgba(2,18,36,0.28)",p.style.setProperty("--wgk-ink","#0f2f47"),p.style.setProperty("--wgk-ink-soft","#315a76"),p.style.setProperty("--wgk-line","rgba(14,116,144,0.24)"),p.style.setProperty("--wgk-inset","rgba(255,255,255,0.42)"),p.style.setProperty("--wgk-value-bg","rgba(8,44,68,0.9)"),de("pp-as-style",`.pp-as-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(14,116,144,0.26);background:#0b3350;box-shadow:inset 0 2px 6px rgba(2,20,38,0.45), inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 18px rgba(12,54,86,0.18);}
.pp-as-dials{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;min-width:0;}
.pp-as-dial{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;padding:8px 4px 7px;border-radius:24px;background:radial-gradient(circle at 36% 26%, rgba(255,255,255,0.98), rgba(226,245,255,0.74) 42%, rgba(176,216,241,0.4) 74%, rgba(124,175,210,0.22));border:1px solid rgba(56,148,196,0.3);box-shadow:inset 0 2px 3px rgba(255,255,255,0.95), inset 0 -3px 7px rgba(16,66,102,0.16), 0 8px 18px rgba(20,70,105,0.14);}
.pp-as-dial .pp-wgk-knob{width:100%;}
.pp-as-dial .pp-wgk-knob-stage{box-shadow:0 0 0 3px rgba(255,255,255,0.85), 0 0 0 5px rgba(14,116,144,0.3), 0 0 0 8px rgba(255,255,255,0.55), 0 0 0 9px rgba(14,116,144,0.16), 0 10px 18px rgba(14,70,105,0.3);}
.pp-as-dial .pp-wgk-knob-label{font-size:9.5px;letter-spacing:0.12em;color:#124461;margin-top:5px;}
.pp-as-dialcap{font-size:7px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#3d6a86;text-align:center;white-space:nowrap;}
.pp-as-trim{display:flex;flex-direction:column;align-items:center;gap:3px;width:100%;max-width:150px;margin:0 auto;padding:8px 10px;border-radius:16px;background:linear-gradient(180deg, rgba(255,255,255,0.75), rgba(186,220,242,0.36));border:1px solid rgba(56,148,196,0.26);box-shadow:inset 0 1px 0 rgba(255,255,255,0.95), 0 5px 12px rgba(20,70,105,0.12);}
.pp-as-trim .pp-wgk-knob-label{color:#124461;}
.pp-as-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:5px 9px;border-radius:9px;border:1px solid rgba(14,116,144,0.24);background:rgba(255,255,255,0.46);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;font-weight:700;color:#1b5677;letter-spacing:0.04em;}`);let d=document.createElement("div");d.className="pp-as-strip",d.textContent="PEARL AIR BAND \xB7 MID 1\u20138 kHz \xB7 HIGH 8 kHz+",c.appendChild(d);let o=document.createElement("canvas");o.width=480,o.height=118,o.className="pp-as-canvas",o.setAttribute("aria-label","Air Sheen airy ice-blue shimmer visualizer"),c.appendChild(o),t.get("midAir")&&(t.get("midAir").format=M=>`${Math.round(M*100)}%`),t.get("highAir")&&(t.get("highAir").format=M=>`${Math.round(M*100)}%`),t.get("trim")&&(t.get("trim").format=M=>`${M>=0?"+":""}${M.toFixed(1)} dB`);let h=document.createElement("div");h.className="pp-as-dials";let x=new Map,m=[],g=(M,b,P,T)=>{let G=t.get(M);if(!G)return;let I=document.createElement("div");I.className="pp-as-dial";let R=We(r,G,n(M),{accent:T,size:108,cap:"aluminum",label:b,pointerColor:"#0f2f47"});x.set(M,R),m.push({id:M,knob:R});let D=document.createElement("span");D.className="pp-as-dialcap",D.textContent=P,I.append(R.el,D),h.appendChild(I)};g("midAir","Mid Air","Silk Body \xB7 1\u20138 kHz","#0284c7"),g("highAir","High Air","Sparkle \xB7 8 kHz+","#0ea5e9"),c.appendChild(h);let A=mt("pp-as-trim"),w=t.get("trim");if(w){let M=We(r,w,n("trim"),{accent:"#0284c7",size:64,cap:"aluminum",label:"Output Trim",pointerColor:"#0f2f47"});x.set("trim",M),m.push({id:"trim",knob:M}),A.appendChild(M.el)}c.appendChild(A);let v=(M,b)=>{let P=x.get(M);return P&&Number.isFinite(P.getValue())?P.getValue():n(M)||b},_=M=>{let b=M&&M.detail&&M.detail.data;if(!b||!b.id)return;let P=t.get(b.id);if(!P)return;let T=Number(b.value);if(Number.isFinite(T)){b.normalized&&(T=P.minValue+T*(P.maxValue-P.minValue));for(let G of m)G.id===b.id&&G.knob.setFromCode(T)}};r.addEventListener("wam-automation",_);let u=o.getContext("2d"),k=0,E=!0,F=0,L=.2,N=.15,V=()=>{if(!E)return;F+=.016;let M=typeof r.getMeterState=="function"?r.getMeterState():{mid:0,high:0},b=s(v("midAir",.45)),P=s(v("highAir",.35)),T=Math.max(s(M.mid),.1+b*.25+Math.sin(F*1.3)*.04),G=Math.max(s(M.high),.08+P*.25+Math.cos(F*1.9)*.04);L+=(T-L)*.14,N+=(G-N)*.14;let I=o.width,R=o.height;if(!u){k=requestAnimationFrame(V);return}u.clearRect(0,0,I,R);let D=u.createLinearGradient(0,0,I,R);D.addColorStop(0,"#0c3554"),D.addColorStop(.5,"#0a2b45"),D.addColorStop(1,"#0f4467"),u.fillStyle=D,u.fillRect(0,0,I,R);let U=u.createRadialGradient(I*.5,R*.45,8,I*.5,R*.45,I*.55);U.addColorStop(0,`rgba(186,230,253,${.13+b*.14})`),U.addColorStop(.55,`rgba(125,211,252,${.04+P*.1})`),U.addColorStop(1,"rgba(0,0,0,0)"),u.fillStyle=U,u.fillRect(0,0,I,R);for(let f=0;f<4;f++){let y=R*(.35+f*.14);u.beginPath();for(let S=0;S<=100;S++){let C=S/100,B=C*I,z=Math.sin(C*Math.PI)**1.4,j=y+Math.sin(C*(4+f*1.1)*Math.PI+F*(.8+f*.2))*(4+b*12)*z+Math.sin(C*17*Math.PI-F*1.4)*P*4*z;S===0?u.moveTo(B,j):u.lineTo(B,j)}u.strokeStyle=f%2===0?`rgba(224,244,255,${.18+L*.42})`:`rgba(125,211,252,${.16+L*.34})`,u.lineWidth=f===0?2.2:1.2,u.lineJoin="round",u.stroke()}let q=Math.round(8+P*42);for(let f=0;f<q;f++){let S=((f*.6180339+F*(.03+P*.06))%1+1)%1*I,C=R*(.16+f*37%68/100)+Math.sin(F*2.4+f*1.7)*(2+P*5),B=.25+.55*Math.abs(Math.sin(F*2.2+f));u.fillStyle=f%3===0?`rgba(254,240,180,${B})`:`rgba(224,246,255,${B})`,f%5===0?(u.save(),u.shadowColor="rgba(186,230,253,0.9)",u.shadowBlur=6,u.beginPath(),u.arc(S,C,1.8+P*1.1,0,Math.PI*2),u.fill(),u.restore()):u.fillRect(S,C,1.6,1.6)}let Y=R-20,J=(f,y,S,C)=>{u.fillStyle="rgba(255,255,255,0.15)",u.fillRect(f,Y,y,4),u.save(),u.shadowColor=C,u.shadowBlur=8,u.fillStyle=C,u.fillRect(f,Y,y*s(S),4),u.restore()};J(20,I*.34,L,"#7dd3fc"),J(I*.5,I*.34,N,"#e0f2fe"),u.font='700 8.5px "JetBrains Mono", ui-monospace, monospace',u.textAlign="left",u.textBaseline="top",u.fillStyle="#bae6fd",u.fillText(`MID AIR ${Math.round(b*100)}%`,20,9),u.textAlign="right",u.fillStyle="#e0f2fe",u.fillText(`HIGH AIR ${Math.round(P*100)}%`,I-20,9),u.textBaseline="bottom",u.textAlign="left",u.fillStyle="rgba(224,242,254,0.68)",u.fillText("AIRY SHEEN",20,R-6),u.textAlign="right",u.fillStyle="rgba(186,230,253,0.76)",u.fillText(`TRIM ${v("trim",0)>=0?"+":""}${v("trim",0).toFixed(1)} dB`,I-20,R-6),k=requestAnimationFrame(V)};return k=requestAnimationFrame(V),p.disconnectGui=()=>{E=!1,cancelAnimationFrame(k),r.removeEventListener("wam-automation",_)},p}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{$e as default};
