var ba=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,n){return new this(e,a).initialize(n)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let n=await(await fetch(e)).json();return Object.assign(this._descriptor,n),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},jt=ba,wa=e=>{let a=globalThis;class n{static getStorageForCapacity(t,r){if(!r.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*r.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,r){if(!r.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=r,this._capacity=(t.byteLength-8)/r.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new r(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let r=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===r)return 0;let l=Math.min(this._availableWrite(r,s),t.length),p=Math.min(this._storageCapacity()-s,l),c=l-p;return this._copy(t,0,this.storage,s,p),this._copy(t,p,this.storage,0,c),Atomics.store(this.write_ptr,0,(s+l)%this._storageCapacity()),l}pop(t){let r=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===r)return 0;let l=!Number.isInteger(t),p=Math.min(this._availableRead(r,s),l?t.length:t);if(l){let c=Math.min(this._storageCapacity()-r,p),b=p-c;this._copy(this.storage,r,t,0,c),this._copy(this.storage,0,t,c,b)}return Atomics.store(this.read_ptr,0,(r+p)%this._storageCapacity()),p}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),r=Atomics.load(this.write_ptr,0);return this._availableRead(t,r)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),r=Atomics.load(this.write_ptr,0);return this._availableWrite(t,r)}_availableRead(t,r){return r>t?r-t:r+this._storageCapacity()-t}_availableWrite(t,r){let s=t-r-1;return r>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,r,s,l,p){for(let c=0;c<p;c++)s[l+c]=t[r+c]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=n)}return n},Kt=wa,xa=e=>{let a=globalThis;class n{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,r,s,l=void 0){if(l===void 0?l=n.DefaultArrayCapacity:l=Math.max(l,n.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let p=r*l;return t.getStorageForCapacity(p,s)}constructor(t,r,s,l,p=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=r,p===void 0?p=n.DefaultArrayCapacity:p=Math.max(p,n.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new t(this._sab,l)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,r){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;r&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let l=!1;return this._rb.pop(t)===this._arrayLength&&(l=!0),l}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=n)}return n},va=xa;var ka=e=>{let a=globalThis;class n{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=n.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=n.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=n.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=n.WamEventBaseBytes+4;static getStorageForEventCapacity(t,r,s=void 0){s===void 0?s=n.DefaultExtraBytesPerEvent:s=Math.max(s,n.DefaultExtraBytesPerEvent);let l=(Math.max(n.WamAutomationEventBytes,n.WamTransportEventBytes,n.WamMidiEventBytes,n.WamBinaryEventBytes)+s)*r;return t.getStorageForCapacity(l,Uint8Array)}constructor(t,r,s,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((c,b)=>{let o=0;switch(c){case"wam-automation":o=n.WamAutomationEventBytes;break;case"wam-transport":o=n.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":o=n.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":o=n.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[c]=o,this._encodeEventType[c]=b,this._decodeEventType[b]=c}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=r,l===void 0?l=n.DefaultExtraBytesPerEvent:l=Math.max(l,n.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(n.WamAutomationEventBytes,n.WamTransportEventBytes,n.WamMidiEventBytes,n.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,r,s){let l=0;return this._eventBytesView.setUint32(l,t),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[r]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(s)?s:-1),l+=8,l}_encode(t){let r=0,{type:s,time:l}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let p=this._eventSizeBytes[s];r=this._writeHeader(p,s,l);let{data:c}=t,b=this._encodeParameterId[c.id],{value:o,normalized:w}=c;this._eventBytesView.setUint16(r,b),r+=2,this._eventBytesView.setFloat64(r,o),r+=8,this._eventBytesView.setUint8(r,w?1:0),r+=1}break;case"wam-transport":{let p=this._eventSizeBytes[s];r=this._writeHeader(p,s,l);let{data:c}=t,{currentBar:b,currentBarStarted:o,tempo:w,timeSigNumerator:x,timeSigDenominator:k,playing:m}=c;this._eventBytesView.setUint32(r,b),r+=4,this._eventBytesView.setFloat64(r,o),r+=8,this._eventBytesView.setFloat64(r,w),r+=8,this._eventBytesView.setUint8(r,x),r+=1,this._eventBytesView.setUint8(r,k),r+=1,this._eventBytesView.setUint8(r,m?1:0),r+=1}break;case"wam-mpe":case"wam-midi":{let p=this._eventSizeBytes[s];r=this._writeHeader(p,s,l);let{data:c}=t,{bytes:b}=c,o=0;for(;o<3;)this._eventBytesView.setUint8(r,b[o]),r+=1,o++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let p=null;if(t.type==="wam-info"){let{data:x}=t;p=new TextEncoder().encode(x.instanceId)}else{let{data:x}=t;p=x.bytes}let c=p.length,b=this._eventSizeBytes[s];r=this._writeHeader(b+c,s,l),this._eventBytesView.setUint32(r,c),r+=4;let o=r+c;o>this._eventBytesAvailable&&console.error(`Event requires ${o} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,r,c).set(p),r+=c}break;default:break}return new Uint8Array(this._eventBytes,0,r)}_decode(){let t=0,r=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,r){case"wam-automation":{let l=this._eventBytesView.getUint16(t);t+=2;let p=this._eventBytesView.getFloat64(t);t+=8;let c=!!this._eventBytesView.getUint8(t);if(t+=1,!(l in this._decodeParameterId))break;let b=this._decodeParameterId[l];return{type:r,time:s,data:{id:b,value:p,normalized:c}}}case"wam-transport":{let l=this._eventBytesView.getUint32(t);t+=4;let p=this._eventBytesView.getFloat64(t);t+=8;let c=this._eventBytesView.getFloat64(t);t+=8;let b=this._eventBytesView.getUint8(t);t+=1;let o=this._eventBytesView.getUint8(t);t+=1;let w=this._eventBytesView.getUint8(t)==1;return t+=1,{type:r,time:s,data:{currentBar:l,currentBarStarted:p,tempo:c,timeSigNumerator:b,timeSigDenominator:o,playing:w}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],p=0;for(;p<3;)l[p]=this._eventBytesView.getUint8(t),t+=1,p++;return{type:r,time:s,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(t);t+=4;let p=new Uint8Array(l);if(p.set(new Uint8Array(this._eventBytes,t,l)),t+=l,r==="wam-info"){let b={instanceId:new TextDecoder().decode(p)};return{type:r,time:s,data:b}}else return{type:r,time:s,data:{bytes:p}}}default:break}return!1}write(...t){let r=t.length,s=this._rb.availableWrite,l=0,p=0;for(;p<r;){let c=t[p],b=this._encode(c),o=b.byteLength,w=0;if(s>=o)o===0?l++:w=this._rb.push(b);else break;s-=w,p++}return p-l}read(){if(this._rb.empty)return[];let t=[],r=this._rb.availableRead,s=0;for(;r>0;){s=this._rb.pop(this._eventSizeArray),r-=s;let l=this._eventSizeView.getUint32(0),p=new Uint8Array(this._eventBytes,0,l-4);s=this._rb.pop(p),r-=s;let c=this._decode();c&&t.push(c)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(r=>{let s=-1;r in this._parameterCodes?s=this._parameterCodes[r]:(s=this._generateParameterCode(),this._parameterCodes[r]=s),this._encodeParameterId[r]=s,this._decodeParameterId[s]=r})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=n)}return n},Yt=ka,ya=(e,a,...n)=>{let i=`(${a.toString()})(${n.map(r=>JSON.stringify(r)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},Oe=ya,_a=e=>{let a=globalThis;class n{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=n)}return n},Ea=_a,Ma=e=>{let a=globalThis,n=(p,c)=>c===0?p:p**1.5**-c,i=(p,c)=>c===0?p:p**1.5**c,t=(p,c,b,o=0)=>n(c===0&&b===1?p:(p-c)/(b-c)||0,o),r=(p,c,b,o=0)=>c===0&&b===1?i(p,o):i(p,o)*(b-c)+c,s=(p,c,b)=>p>=c&&p<=b;class l{constructor(c,b={}){let{type:o,label:w,defaultValue:x,minValue:k,maxValue:m,discreteStep:P,exponent:_,choices:f,units:h}=b;o===void 0&&(o="float"),w===void 0&&(w=""),x===void 0&&(x=0),f===void 0&&(f=[]),o==="boolean"||o==="choice"?(P=1,k=0,f.length?m=f.length-1:m=1):(k===void 0&&(k=0),m===void 0&&(m=1),P===void 0&&(P=0),_===void 0&&(_=0),h===void 0&&(h=""));let u=`Param config error | ${c}: `;if(k>=m)throw Error(u.concat("minValue must be less than maxValue"));if(!s(x,k,m))throw Error(u.concat("defaultValue out of range"));if(P%1||P<0)throw Error(u.concat("discreteStep must be a non-negative integer"));if(P>0&&(k%1||m%1||x%1))throw Error(u.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(o==="choice"&&!f.length)throw Error(u.concat("choice type parameter requires list of strings in choices"));this.id=c,this.label=w,this.type=o,this.defaultValue=x,this.minValue=k,this.maxValue=m,this.discreteStep=P,this.exponent=_,this.choices=f,this.units=h}normalize(c){return t(c,this.minValue,this.maxValue,this.exponent)}denormalize(c){return r(c,this.minValue,this.maxValue,this.exponent)}valueString(c){return this.choices?this.choices[c]:this.units!==""?`${c} ${this.units}`:`${c}`}}if(a.AudioWorkletProcessor){let p=a.webAudioModules.getModuleScope(e);p.WamParameterInfo||(p.WamParameterInfo=l)}return l},Sa=Ma,Pa=e=>{let a=globalThis,n=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,l,p=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(n),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:c}=s;this._discrete=!!c,this._N=this._discrete?0:l,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(p),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:l}=this.info,p=t._tableReferences[s];if(p){let c=p.indexOf(l);c!==-1&&p.splice(c,1),p.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,s].join("_"),p=this._tableKey,{id:c}=this.info;if(l!==p){if(t._tables[l]){let b=t._tableReferences[l];b?b.push(c):t._tableReferences[l]=[c]}else{let b=Math.abs(s);b=Math.pow(3-b,b*(b+2));let o=b===1,w=this._N,x=new Float32Array(w+1);if(o)for(let k=0;k<=w;++k)x[k]=k/w;else for(let k=0;k<=w;++k)x[k]=(k/w)**b;t._tables[l]=x,t._tableReferences[l]=[c]}this._removeTableReference(p),this._skew=s,this._tableKey=l,this._table=t._tables[this._tableKey]}}setStartValue(s,l=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,l){if(this.done)return;let p=l-s,c=0,b=this._N-this._n;if(this._discrete||!b)c=p;else{if(b<p&&(c=Math.min(p-b,n),l-=c),l>s)if(this._inverted)for(let o=s;o<l;++o){let w=1-this._table[this._N-++this._n];this.values[o]=this._startValue+w*this._deltaValue}else for(let o=s;o<l;++o){let w=this._table[++this._n];this.values[o]=this._startValue+w*this._deltaValue}c>0&&(s=l,l+=c)}c>0&&(this.values.fill(this._endValue,s,l),this._filled+=c),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let r=a.webAudioModules.getModuleScope(e);r.WamParameterInterpolator||(r.WamParameterInterpolator=t)}return t},Aa=Pa,Ca=e=>{let a=globalThis,{AudioWorkletProcessor:n,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:r,WamEventRingBuffer:s,WamParameter:l,WamParameterInterpolator:p}=t;class c extends n{constructor(o){super();let{groupId:w,moduleId:x,instanceId:k,useSab:m}=o.processorOptions;if(!x)throw Error("must provide moduleId argument in processorOptions!");if(!k)throw Error("must provide instanceId argument in processorOptions!");this.groupId=w,this.moduleId=x,this.instanceId=k,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...o){let w=0;for(;w<o.length;)this._eventQueue.push({id:0,event:o[w]}),w++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...o){i.emitEvents(this,...o)}clearEvents(){this._eventQueue=[]}process(o,w,x){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let k=this._getProcessingSlices(),m=0;for(;m<k.length;){let{range:P,events:_}=k[m],[f,h]=P,u=0;for(;u<_.length;)this._processEvent(_[u]),u++;this._interpolateParameterValues(f,h),this._process(f,h,o,w,x),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(o=>{let w=this._parameterInfo[o];this._parameterState[o]=new l(this._parameterInfo[o]),this._parameterInterpolators[o]=new p(w,256)})}_configureSab(){let w=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(w),this._eventReader.setParameterIds(w)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:w}})}async _onMessage(o){if(o.data.request){let{id:w,request:x,content:k}=o.data,m={id:w,response:x},P=x.split("/"),_=P[0],f=P[1];if(m.content="error",_==="get")if(f==="parameterInfo"){let{parameterIds:h}=k;h.length||(h=Object.keys(this._parameterInfo));let u={},d=0;for(;d<h.length;){let y=h[d];u[y]=this._parameterInfo[y],d++}m.content=u}else if(f==="parameterValues"){let{normalized:h,parameterIds:u}=k;m.content=this._getParameterValues(h,u)}else f==="state"?m.content=this._getState():f==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(_==="set"){if(f==="parameterValues"){let{parameterValues:h}=k;this._setParameterValues(h,!0),delete m.content}else if(f==="state"){let{state:h}=k;this._setState(h),delete m.content}}else if(_==="add"){if(f==="event"){let{event:h}=k;this._eventQueue.push({id:w,event:h}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(_==="remove"){if(f==="events"){let h=this._eventQueue.map(u=>u.id);this.clearEvents(),m.content=h}}else if(_==="connect"){if(f==="events"){let{wamInstanceId:h,output:u}=k;this._connectEvents(h,u),delete m.content}}else if(_==="disconnect"){if(f==="events"){let{wamInstanceId:h,output:u}=k;this._disconnectEvents(h,u),delete m.content}}else if(_==="initialize"){if(f==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(f==="eventSab"){let{mainToAudioEventSab:h,audioToMainEventSab:u}=k;this._audioToMainEventSab=u,this._mainToAudioEventSab=h;let d=Object.keys(this._parameterInfo);this._eventWriter=new s(r,this._audioToMainEventSab,d),this._eventReader=new s(r,this._mainToAudioEventSab,d),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else o.data.destroy&&this.destroy()}_onTransport(o){console.error("_onTransport not implemented!")}_onMidi(o){console.error("_onMidi not implemented!")}_onSysex(o){console.error("_onMidi not implemented!")}_onMpe(o){console.error("_onMpe not implemented!")}_onOsc(o){console.error("_onOsc not implemented!")}_setState(o){o.parameterValues&&this._setParameterValues(o.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(o,w){let x={};(!w||!w.length)&&(w=Object.keys(this._parameterState));let k=0;for(;k<w.length;){let m=w[k],P=this._parameterState[m];x[m]={id:m,value:o?P.normalizedValue:P.value,normalized:o},k++}return x}_setParameterValues(o,w){let x=Object.keys(o),k=0;for(;k<x.length;)this._setParameterValue(o[x[k]],w),k++}_setParameterValue(o,w){let{id:x,value:k,normalized:m}=o,P=this._parameterState[x];if(!P)return;m?P.normalizedValue=k:P.value=k;let _=this._parameterInterpolators[x];w?_.setEndValue(P.value):_.setStartValue(P.value)}_interpolateParameterValues(o,w){let x=Object.keys(this._parameterInterpolators),k=0;for(;k<x.length;)this._parameterInterpolators[x[k]].process(o,w),k++}_connectEvents(o,w){i.connectEvents(this.groupId,this.instanceId,o,w)}_disconnectEvents(o,w){if(typeof o>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,o,w)}_getProcessingSlices(){let o="add/event",{currentTime:w,sampleRate:x}=a,k={};this._eventQueueRequiresSort&&(this._eventQueue.sort((h,u)=>h.event.time-u.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:h,event:u}=this._eventQueue[m],d=u.time-w,y=d>0?Math.round(d*x):0;if(y<this._samplesPerQuantum)k[y]?k[y].push(u):k[y]=[u],h?this.port.postMessage({id:h,response:o}):this._eventSabReady?this._eventWriter.write(u):this.port.postMessage({event:u}),this._eventQueue.shift(),m=-1;else break;m++}let P=[],_=Object.keys(k);_[0]!=="0"&&(_.unshift("0"),k[0]=[]);let f=_.length-1;for(m=0;m<_.length;){let h=_[m],u=parseInt(h),d=m<f?parseInt(_[m+1]):this._samplesPerQuantum;P.push({range:[u,d],events:k[h]}),m++}return P}_processEvent(o){switch(o.type){case"wam-automation":this._setParameterValue(o.data,!0);break;case"wam-transport":this._onTransport(o.data);break;case"wam-midi":this._onMidi(o.data);break;case"wam-sysex":this._onSysex(o.data);break;case"wam-mpe":this._onMpe(o.data);break;case"wam-osc":this._onOsc(o.data);break;default:break}}_process(o,w,x,k,m){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=c)),c},Ra=Ca,Pt=Kt(),At=Yt(),Qt=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:n}=e;await Oe(n,Kt,a),await Oe(n,Yt,a),await Oe(n,va,a),await Oe(n,Ea,a),await Oe(n,Sa,a),await Oe(n,Aa,a),await Oe(n,Ra,a)}constructor(e,a){let{audioContext:n,groupId:i,moduleId:t,instanceId:r}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:r,...a.processorOptions},super(n,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",n=this._generateMessageId();return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let n="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:n,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",n=this._generateMessageId();return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(n=>{this._pendingResponses[a]=n,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",n=this._generateMessageId();return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(n=>{this._pendingResponses[a]=n,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,n){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,n)}removeEventListener(e,a,n){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,n)}scheduleEvents(...e){let a=0,n=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<n;){let i=e[a],t="add/event",r=this._generateMessageId(),s=!1;new Promise((l,p)=>{this._pendingResponses[r]=l,this._pendingEvents[r]=()=>{s||p()},this.port.postMessage({id:r,request:t,content:{event:i}})}).then(l=>{s=!0,delete this._pendingEvents[r],this._onEvent(i)}).catch(l=>{delete this._pendingResponses[r]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let n="connect/events",i=this._generateMessageId();new Promise((t,r)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:n,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let n="disconnect/events",i=this._generateMessageId();new Promise((t,r)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:n,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(n=>{this._pendingResponses[a]=n,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:n,event:i,eventSab:t}=a;if(n){let{id:r,content:s}=a,l=this._pendingResponses[r];l&&(delete this._pendingResponses[r],l(s))}else if(t){this._useSab=!0;let{eventCapacity:r,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=At.getStorageForEventCapacity(Pt,r),this._audioToMainEventSab=At.getStorageForEventCapacity(Pt,r),this._eventWriter=new At(Pt,this._mainToAudioEventSab,s),this._eventReader=new At(Pt,this._audioToMainEventSab,s);let l="initialize/eventSab",p=this._generateMessageId();new Promise((c,b)=>{this._pendingResponses[p]=c,this.port.postMessage({id:p,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(c=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(o=>{this._onEvent(o)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var se=e=>Math.max(0,Math.min(1,e)),fe=(e,a,n)=>e<a?a:e>n?n:e;function ct(e,a){if(typeof document>"u")return null;let n=document.getElementById(e);return n||(n=document.createElement("style"),n.id=e,n.textContent=a,(document.head||document.documentElement).appendChild(n)),n}function Ke(e,a){if(!Number.isFinite(a))return 0;let n=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,r=l=>n===0?l:Math.pow(l,Math.pow(1.5,-n));if(i===0&&t===1)return se(r(a));let s=(a-i)/(t-i||1);return se(r(Number.isFinite(s)?s:0))}function Ct(e,a){let n=se(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,r=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=b=>i===0?b:Math.pow(b,Math.pow(1.5,i)),l=t===0&&r===1?s(n):s(n)*(r-t)+t,p=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,c=l;return p>0&&(c=t+Math.round((l-t)/p)*p),fe(c,t,r)}function Jt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let p=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-p)]??String(Math.round(a))}let n=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-n,r=Math.abs(a),s=2;t>=500?s=0:t>=20||r>=100?s=1:t>=1?s=2:s=3;let l=a.toFixed(s);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function ia(e,a,n){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:n,normalized:!1}})).catch(()=>{})}function Nt(e){let a=document.createElement("span");return a.textContent=e,a}var Bt=`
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
`,Xt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},pt="#FF8800",oa="#FFB259",It="#4ADE80";function lt(e,a,n,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*n,y:a+Math.sin(t)*n}}function la(e,a,n,i,t){let r=lt(e,a,n,i),s=lt(e,a,n,t),l=Math.abs(t-i)>180?1:0;return`M ${r.x.toFixed(2)} ${r.y.toFixed(2)} A ${n} ${n} 0 ${l} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function La(e,a,n,i,t=0){let r=document.createElementNS("http://www.w3.org/2000/svg","svg");r.setAttribute("viewBox","0 0 100 100"),r.setAttribute("class","pp-wgk-knob-svg"),r.setAttribute("aria-hidden","true");let s=Xt[e]||Xt.obsidian,l=-135+se(t)*270,p=lt(50,50,39.6,l),c=lt(50,50,45.2,l),b=[];for(let o=0;o<=12;o++){let w=-135+270*o/12,x=o%2===0,k=lt(50,50,x?45.5:46.2,w),m=lt(50,50,x?49:48.2,w);b.push(`<line x1="${k.x.toFixed(2)}" y1="${k.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${x?.7:.36})" stroke-width="${x?1.5:1}" stroke-linecap="round"/>`)}return r.innerHTML=`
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
        <stop offset="0%" stop-color="${pt}"/>
        <stop offset="62%" stop-color="${oa}"/>
        <stop offset="100%" stop-color="${It}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${b.join("")}</g>
    <path d="${la(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${c.x.toFixed(2)}" y2="${c.y.toFixed(2)}" stroke="${It}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${n}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${It}"/>
    </g>
  `,r}var Ia="riffbox-studio",Fa=3,Vt="kv",Rt=null;function pa(){return Rt||(Rt=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,n=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Ia,Fa);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>n(i.result),i.onerror=()=>n(null),i.onblocked=()=>n(null),window.setTimeout(()=>n(null),3e3)}catch{n(null)}}),Rt)}function Gt(e){return`pluginUserPresets:${e}`}function ca(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[n,i]of Object.entries(e)){let t=Number(i);n&&Number.isFinite(t)&&(a[n]=t)}return a}function da(e){if(!Array.isArray(e))return[];let a=[],n=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let r=t,s=typeof r.name=="string"?r.name.trim().slice(0,32):"";if(!s)continue;let l=typeof r.id=="string"&&r.id?r.id:`p${i}`,p=l,c=1;for(;n.has(p);)c+=1,p=`${l}-${c}`;n.add(p);let b=Number.isFinite(Number(r.createdAt))?Number(r.createdAt):Date.now();a.push({id:p,name:s,createdAt:b,values:ca(r.values)})}return a}function ua(e){return`riffbox:${Gt(e)}`}function Dt(e){try{let a=window.localStorage.getItem(ua(e));return a?da(JSON.parse(a)):[]}catch{return[]}}function Lt(e,a){try{return window.localStorage.setItem(ua(e),JSON.stringify(a)),!0}catch{return!1}}async function Na(e){let a=await pa();return a?new Promise(n=>{try{let i=a.transaction(Vt,"readonly").objectStore(Vt).get(Gt(e));i.onsuccess=()=>n(da(i.result)),i.onerror=()=>n(Dt(e))}catch{n(Dt(e))}}):Dt(e)}async function Va(e,a){let n=await pa();return n?new Promise(i=>{try{let t=n.transaction(Vt,"readwrite");t.objectStore(Vt).put(JSON.parse(JSON.stringify(a)),Gt(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Lt(e,a)),t.onabort=()=>i(Lt(e,a))}catch{i(Lt(e,a))}}):Lt(e,a)}var Zt=new WeakMap,kt=null,ea=0;function Ba(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=kt;return a&&!a.node?(a.node=e,Zt.set(e,a),kt=null,a):Zt.get(e)??null}function ga(e,a){if(!e)return;let n=Ba(e);n&&n.addControl(a)}function Ta(e){let a=[],n=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",r=t.toLowerCase();n.has(r)||(n.add(r),a.push({name:t,values:ca(i.values)}))}return!n.has("init")&&!n.has("default")&&a.unshift({name:"Init",values:{}}),a}function Da(e,a,n){let i=(n.presetId||n.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=Ta(n.presets),r=[],s=[],l="__custom",p=!1,c=!1,b="",o=document.createElement("div");o.className="pp-wgk-presetbar",o.setAttribute("role","group"),o.setAttribute("aria-label","Plugin presets");let w=document.createElement("button");w.type="button",w.className="pp-wgk-preset-arrow pp-wgk-preset-prev",w.textContent="\u25C0",w.title="Previous preset",w.setAttribute("aria-label","Previous preset");let x=document.createElement("button");x.type="button",x.className="pp-wgk-preset-arrow pp-wgk-preset-next",x.textContent="\u25B6",x.title="Next preset",x.setAttribute("aria-label","Next preset");let k=document.createElement("span");k.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",k.appendChild(m);let P=document.createElement("button");P.type="button",P.className="pp-wgk-preset-save",P.textContent="+ Save",P.title="Save the current knob positions as a custom preset",P.setAttribute("aria-label","Save current settings as a custom preset"),o.append(w,k,x,P);let _=document.createElement("form");_.className="pp-wgk-preset-form",_.hidden=!0;let f=document.createElement("input");f.type="text",f.className="pp-wgk-preset-input",f.maxLength=32,f.placeholder="Preset name",f.setAttribute("aria-label","New preset name"),f.autocomplete="off",f.spellcheck=!1;let h=document.createElement("button");h.type="submit",h.className="pp-wgk-preset-confirm",h.textContent="Save";let u=document.createElement("button");u.type="button",u.className="pp-wgk-preset-cancel",u.textContent="Cancel",_.append(f,h,u),a.append(o,_);let d=()=>[...t.map((M,A)=>({key:`f:${A}`,kind:"factory",name:M.name,values:M.values})),...r.map(M=>({key:`u:${M.id}`,kind:"user",name:M.name,values:M.values}))],y=()=>{let M=new Set,A=[];for(let F of s)M.has(F.paramId)||(M.add(F.paramId),A.push(F));return A},C=()=>{let M={};for(let A of y()){let F=A.getValue();Number.isFinite(F)&&(M[A.paramId]=F)}return M},V=(M,A)=>Object.prototype.hasOwnProperty.call(M,A.paramId)&&Number.isFinite(M[A.paramId])?M[A.paramId]:A.defaultValue,B=M=>{let A=y();if(A.length===0)return!1;for(let F of A){let q=F.getValue(),H=V(M.values,F);if(!Number.isFinite(q)||Math.abs(q-H)>Math.max(1e-4,Math.abs(H)*5e-4))return!1}return!0},S=()=>{let M=JSON.stringify([t.map(A=>A.name),r.map(A=>[A.id,A.name])]);if(M!==b){b=M,m.innerHTML="";let A=document.createElement("option");A.value="__custom",A.textContent="Custom",A.disabled=!0,m.appendChild(A);let F=document.createElement("optgroup");F.label="Factory Presets",t.forEach((H,J)=>{let Ne=document.createElement("option");Ne.value=`f:${J}`,Ne.textContent=H.name,F.appendChild(Ne)}),m.appendChild(F);let q=document.createElement("optgroup");if(q.label="User Saved Presets",r.length===0){let H=document.createElement("option");H.value="__none",H.textContent="No saved presets yet",H.disabled=!0,q.appendChild(H)}else r.forEach(H=>{let J=document.createElement("option");J.value=`u:${H.id}`,J.textContent=H.name,q.appendChild(J)});m.appendChild(q)}m.value=l,m.value!==l&&(m.value="__custom")},I=()=>{if(c||p)return;let A=d().find(F=>B(F));l=A?A.key:"__custom",S()},g=(M,A,F)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:M,presetKind:A,values:{...F}}}))}catch{}},D=M=>{c=!0;try{let A=new Map;for(let F of y())A.set(F.paramId,V(M.values,F));for(let F of s){let q=A.get(F.paramId);if(q!==void 0)try{F.apply(q)}catch{}}}finally{c=!1}l=M.key,S(),g(M.name,M.kind,C())},K=M=>{let A=d();if(A.length===0)return;let F=A.findIndex(J=>J.key===l),q=F<0?M>0?0:A.length-1:(F+M+A.length)%A.length;D(A[q]);let H=m.value;m.value=H};w.addEventListener("click",()=>K(-1)),x.addEventListener("click",()=>K(1)),m.addEventListener("change",()=>{let M=d().find(A=>A.key===m.value);M?D(M):S()});let $="",z=()=>{let M=d().find(F=>F.key===l),A=`My Preset ${r.length+1}`;M&&M.name.toLowerCase()!=="init"&&(A=`${M.name} Custom`),r.some(F=>F.name.toLowerCase()===A.toLowerCase())&&(A=`My Preset ${r.length+1}`),$=A,f.value=A,_.hidden=!1,window.setTimeout(()=>{try{f.focus({preventScroll:!0}),f.select()}catch{}},0)},ee=()=>{_.hidden=!0},be=(M,A)=>{P.textContent=M,P.dataset.state=A?"saved":"error",window.setTimeout(()=>{p||(P.textContent="+ Save",delete P.dataset.state)},1300)},Me=async()=>{let M=f.value.trim().slice(0,32)||$||`My Preset ${r.length+1}`,A=C(),F=r.find(J=>J.name.toLowerCase()===M.toLowerCase()),q="";if(F)F.values=A,F.createdAt=Date.now(),q=`u:${F.id}`;else{ea+=1;let J=`p${Date.now().toString(36)}${ea.toString(36)}`;r.push({id:J,name:M,values:A,createdAt:Date.now()}),q=`u:${J}`}let H=await Va(i,r);p||(ee(),l=q,S(),be(H?"Saved":"Save failed",H),g(M,"user",A))};P.addEventListener("click",()=>{if(!_.hidden){ee();return}z()}),u.addEventListener("click",()=>{ee();try{P.focus({preventScroll:!0})}catch{}}),f.addEventListener("keydown",M=>{M.key==="Escape"&&(M.preventDefault(),ee())}),_.addEventListener("submit",M=>{M.preventDefault(),Me()});let Se=()=>{window.setTimeout(I,0)};e.addEventListener("pointerup",Se),e.addEventListener("keyup",Se),e.addEventListener("wheel",()=>window.setTimeout(I,30),{passive:!0});let $e={node:null,element:o,addControl:M=>{s.push(M)}};return kt=$e,S(),(async()=>{let M=await Na(i);if(p)return;r=M;let A=d();l.startsWith("u:")&&!A.some(F=>F.key===l)&&(l="__custom"),S(),I()})(),{element:o,destroy:()=>{p=!0,kt===$e&&(kt=null),e.removeEventListener("pointerup",Se),e.removeEventListener("keyup",Se)}}}function ma(e){ct("pp-wgk-base",Bt);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let b of["tl","tr","bl","br"]){let o=document.createElement("span");o.className=`pp-wgk-screw pp-wgk-screw--${b}`,a.appendChild(o)}let n=document.createElement("div");n.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let b=document.createElement("span");b.className="pp-wgk-kicker",b.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(b)}let t=document.createElement("span");t.className="pp-wgk-title";let r=document.createElement("span");r.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(r,s),i.appendChild(t),n.appendChild(i),e.subtitle){let b=Nt(e.subtitle);b.className="pp-wgk-subtitle",n.appendChild(b)}let l=Da(a,n,e);a.appendChild(n);let p=null;e.tagline&&(p=document.createElement("div"),p.className="pp-wgk-tagline",p.textContent=e.tagline,a.appendChild(p));let c=document.createElement("div");return c.className="pp-wgk-body",a.appendChild(c),{root:a,body:c,header:n,titleEl:t,taglineEl:p,presetBar:l.element}}function Fe(e=2,a={}){ct("pp-wgk-base",Bt);let n=document.createElement("div");return n.className="pp-wgk-grid",n.style.setProperty("--wgk-cols",String(e)),a.gap&&n.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(n.dataset.narrow="true",n.style.setProperty("--wgk-narrow",String(a.narrowCols))),n}var Wt=0;function Wa(e,a,n){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&n(t)})}function za(e,a,n){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:n}}))}catch{}}function ha(e,a,n,i={}){ct("pp-wgk-base",Bt),Wt+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${Wt}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let r=i.accent||pt,s=i.size||70,l=i.cap||"obsidian",p=i.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":oa),c=t.label||t.id,b=document.createElement("div");if(b.className="pp-wgk-knob",b.style.setProperty("--wgk-knob-size",`${s}px`),b.style.setProperty("--wgk-accent",r),i.showLabel!==!1){let g=Nt(c.toUpperCase());g.className="pp-wgk-knob-label",g.title=c,b.appendChild(g)}let o=document.createElement("div");o.className="pp-wgk-knob-stage",o.tabIndex=0,o.setAttribute("role","slider"),o.setAttribute("aria-label",c);let w=Ke(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),x=La(l,r,p,Wt,w);o.appendChild(x),b.appendChild(o);let k=null;i.showValue!==!1&&(k=Nt(""),k.className="pp-wgk-knob-value",b.appendChild(k));let m=x.querySelector(".pp-wgk-knob-arc"),P=x.querySelector(".pp-wgk-knob-arc-glow"),_=x.querySelector(".pp-wgk-knob-pointer"),f=document.createElement("span");f.className="pp-wgk-knob-aura",f.setAttribute("aria-hidden","true"),o.insertBefore(f,x),e&&ja(e,b,o,P,m,r);let h=Number(t.minValue),u=Number(t.maxValue),d=Number(t.defaultValue),y=Ct(t,Ke(t,Number.isFinite(n)?n:d)),C=()=>{let g=Ke(t,y),D=-135+g*270;if(m&&P)if(g>.004){let K=la(50,50,41.5,-135,D);m.setAttribute("d",K),P.setAttribute("d",K),m.style.opacity="1",P.style.opacity="0.7"}else m.setAttribute("d",""),P.setAttribute("d","");_&&_.setAttribute("transform",`rotate(${D.toFixed(2)} 50 50)`),k&&(k.textContent=Jt(t,y)),o.setAttribute("aria-valuemin",String(h)),o.setAttribute("aria-valuemax",String(u)),o.setAttribute("aria-valuenow",String(y)),o.setAttribute("aria-valuetext",Jt(t,y))},V=(g,D=!1)=>{if(!Number.isFinite(g))return;let K=Ct(t,Ke(t,g));if(!D&&Math.abs(K-y)<1e-12){C();return}y=K,C(),D&&(i.onInput?i.onInput(y):ia(e,t.id,y),za(b,t.id,y))},B=(g,D=!1)=>V(Ct(t,se(g)),D),S=null;o.addEventListener("pointerdown",g=>{if(!(g.button!==void 0&&g.button!==0)){S={pointerId:g.pointerId,startY:g.clientY,startNorm:Ke(t,y)};try{o.setPointerCapture(g.pointerId)}catch{}o.style.cursor="grabbing",o.focus({preventScroll:!0}),g.preventDefault()}}),o.addEventListener("pointermove",g=>{if(!S||S.pointerId!==g.pointerId)return;let D=g.shiftKey?480:150;B(S.startNorm+(S.startY-g.clientY)/D,!0)});let I=g=>{!S||g&&S.pointerId!==g.pointerId||(S=null,o.style.cursor="ns-resize")};return o.addEventListener("pointerup",I),o.addEventListener("pointercancel",I),o.addEventListener("lostpointercapture",I),o.addEventListener("wheel",g=>{g.preventDefault();let D=Ke(t,y),K=(g.deltaY<0?1:-1)*(g.shiftKey?.008:.025);B(D+K,!0)},{passive:!1}),o.addEventListener("dblclick",()=>V(d,!0)),o.addEventListener("keydown",g=>{let D=Ke(t,y);if(g.key==="ArrowUp"||g.key==="ArrowRight")D+=g.shiftKey?.1:.02;else if(g.key==="ArrowDown"||g.key==="ArrowLeft")D-=g.shiftKey?.1:.02;else if(g.key==="PageUp")D+=.1;else if(g.key==="PageDown")D-=.1;else if(g.key==="Home")D=0;else if(g.key==="End")D=1;else return;g.preventDefault(),B(D,!0)}),e&&ga(e,{paramId:t.id,getValue:()=>y,apply:g=>V(g,!0),defaultValue:d}),Wa(b,t.id,g=>V(g,!1)),C(),{el:b,info:t,getValue:()=>y,setValue:V,setFromCode:g=>{Number.isFinite(g)&&(y=Ct(t,Ke(t,g)),C())}}}function Ht(e,a,n={}){ct("pp-wgk-base",Bt);let i=n.accent||pt,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${n.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let r=Math.max(1,n.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(r)),n.ariaLabel&&t.setAttribute("role","group"),n.ariaLabel&&t.setAttribute("aria-label",n.ariaLabel);let s=[],l=fe(Math.round(a),0,Math.max(0,e.length-1)),p=fe(Math.round(n.defaultIndex??a),0,Math.max(0,e.length-1)),c=()=>{s.forEach((o,w)=>{let x=w===l;o.setAttribute("aria-pressed",String(x)),o.style.borderColor=x?i:"",o.style.background=x?n.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",o.style.color=x?n.variant==="push"?"":"#ffffff":"",o.style.boxShadow=x&&n.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((o,w)=>{let x=document.createElement("button");x.type="button",x.className="pp-wgk-btn",x.title=o,x.setAttribute("aria-label",o);let k=Nt(o);k.style.display="block",k.style.overflow="hidden",k.style.textOverflow="ellipsis",k.style.whiteSpace="nowrap",x.appendChild(k),x.addEventListener("click",()=>{l!==w&&(l=w,c(),n.onChange&&n.onChange(l))}),s.push(x),t.appendChild(x)});let b=(o,w=!1)=>{let x=fe(Math.round(o),0,Math.max(0,e.length-1));if(x===l){c();return}l=x,c(),w&&n.onChange&&n.onChange(l)};if(n.node&&n.paramId){let o=n.paramId;ga(n.node,{paramId:o,getValue:()=>l,apply:w=>{let x=fe(Math.round(w),0,Math.max(0,e.length-1));b(x,!0),ia(n.node,o,x)},defaultValue:p})}return c(),{el:t,getIndex:()=>l,setIndex:b}}var tt=32,Ee=64,ta=new WeakMap;function Oa(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function aa(e,a=0,n=1){let i=Number(e);return Number.isFinite(i)?fe(i,a,n):a}function na(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(tt),wave:new Float32Array(Ee),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function $a(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,n=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(n=i)}}catch{}if(!n)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),n=t}}catch{n=null}if(n){e.analyser=n;try{e.freq=new Uint8Array(n.frequencyBinCount),e.timeBytes=new Uint8Array(n.fftSize),e.timeFloat=new Float32Array(n.fftSize)}catch{e.analyser=null}}}function Ga(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let n=e.node,i=null;try{n&&typeof n.getMeterState=="function"&&(i=n.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,r=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let p of s){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(t=Math.max(t,Math.min(1.5,c)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let p of l){let c=Number(i[p]);Number.isFinite(c)&&c>=0&&(r=Math.max(r,Math.min(1.5,c)))}r===0&&t>0&&(r=Math.min(1,t*.85)),e.meterLevel=aa(t),e.meterPeak=aa(r)}function Ha(e,a){let n=e.state;if(e.lastSample>0&&a-e.lastSample<5)return n;let i=e.lastSample>0?fe((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,$a(e),Ga(e,a);let t=0,r=0,s=0,l=0,p=0,c=e.analyser;if(c)try{if(e.timeFloat){c.getFloatTimeDomainData(e.timeFloat);let _=e.timeFloat,f=0,h=0;for(let d=0;d<_.length;d++){let y=_[d];f+=y*y;let C=y<0?-y:y;C>h&&(h=C)}t=Math.sqrt(f/Math.max(1,_.length)),r=h;let u=Math.max(1,Math.floor(_.length/Ee));for(let d=0;d<Ee;d++)n.wave[d]=fe(_[Math.min(_.length-1,d*u)]||0,-1,1)}else if(e.timeBytes){c.getByteTimeDomainData(e.timeBytes);let _=e.timeBytes,f=0,h=0;for(let d=0;d<_.length;d++){let y=(_[d]-128)/128;f+=y*y;let C=y<0?-y:y;C>h&&(h=C)}t=Math.sqrt(f/Math.max(1,_.length)),r=h;let u=Math.max(1,Math.floor(_.length/Ee));for(let d=0;d<Ee;d++)n.wave[d]=fe(((_[Math.min(_.length-1,d*u)]||128)-128)/128,-1,1)}if(e.freq){c.getByteFrequencyData(e.freq);let _=e.freq.length,f=Math.max(2,Math.floor(_*.06)),h=Math.max(f+1,Math.floor(_*.28)),u=Math.max(h+1,Math.floor(_*.82)),d=(y,C)=>{let V=0,B=Math.min(_,C);for(let S=y;S<B;S++)V+=e.freq[S];return B>y?V/(B-y)/255:0};s=d(1,f),l=d(f,h),p=d(h,u);for(let y=0;y<tt;y++){let C=y/tt,V=(y+1)/tt,B=Math.max(1,Math.floor(1+Math.pow(C,1.8)*(_-2))),S=Math.max(B+1,Math.floor(1+Math.pow(V,1.8)*(_-2))),I=0;for(let g=B;g<Math.min(_,S);g++)I=Math.max(I,e.freq[g]);n.spectrum[y]=Math.pow(I/255,.82)}}}catch{}let b=se(Math.max(t*2.8,e.meterLevel));r=se(Math.max(r*1.35,e.meterPeak,b*.82));let o=b>.014||r>.03;if(!c)for(let _=0;_<tt;_++){let f=o?r*Math.pow(1-_/tt,.8)*(.55+.45*Math.sin(a*.004+_*.7)):0;n.spectrum[_]+=(Math.max(0,f)-n.spectrum[_])*.25}let w=fe(i*28,.05,.7),x=fe(i*6.5,.02,.25);n.level+=(b-n.level)*(b>n.level?w:x),n.rms=t,n.peak=Math.max(r,n.peak*Math.exp(-i*5.2)),n.bass+=(se(s*1.25)-n.bass)*(s>n.bass?.45:.16),n.mid+=(se(l*1.2)-n.mid)*(l>n.mid?.45:.16),n.high+=(se(p*1.35)-n.high)*(p>n.high?.45:.16),n.active=o,n.time=a/1e3,e.slowLevel+=(b-e.slowLevel)*(b>e.slowLevel?.12:.045);let k=Math.max(0,r-e.prevPeak);e.prevPeak+=(r-e.prevPeak)*(r>e.prevPeak?.5:.06);let m=se(Math.max(k*2.2,(r-e.slowLevel*.55)*1.15));n.transient=m,m>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-i*4.8);let P=o?n.level*.55+n.peak*.65:0;return e.springVel+=(P-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),n.spring=e.spring,n.kick=se(Math.max(e.kick,e.spring*.55)),n}function Ua(e){if(!e||typeof e!="object"&&typeof e!="function"){let n=na(e);return n.triedAnalyser=!0,n}let a=ta.get(e);return a||(a=na(e),ta.set(e,a)),a}function ra(e){let a=Ua(e);return Ha(a,Oa())}var vt=[],qa=new WeakMap,sa=new WeakMap,Ot=new WeakMap,yt=0,Ft=0;function ja(e,a,n,i,t,r){vt.push({node:e,el:a,stage:n,glowEl:i,arcEl:t,accent:r,deadFrames:0}),Xa()}function Ka(e){let a=(e||pt).trim(),n=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(n){let t=n[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function zt(e,a){let[n,i,t]=Ka(e);return`rgba(${n},${i},${t},${se(a).toFixed(3)})`}function Ya(e,a){if(!e||sa.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let n=e.parentNode;if(!n)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",n.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let r={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(Ee),new Float32Array(Ee),new Float32Array(Ee)],deadFrames:0};a.overlayList.push(r),sa.set(e,r)}function Qa(e,a,n,i){let t=Ot.get(e);return t?t.node=a:(t={node:a,accent:n,lastScan:0,childCount:-1,overlayList:[],meterList:[]},Ot.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(r=>Ya(r,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(r=>r.canvas.isConnected&&r.overlay.isConnected),t}function Ja(e,a,n){let i=e.canvas,t=e.overlay,r=e.ctx;if(!r||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,l=t.height;r.clearRect(0,0,s,l);let p=n/1e3,c=a.level,b=a.peak,o=Math.min(1.4,a.spring),w=se(c*.62+o*.48+b*.18),x=pt;e.trails.pop();let k=new Float32Array(Ee);for(let d=0;d<Ee;d++){let y=a.wave[d]||0,C=Math.sin(p*2.2+d*.36)*.14+Math.sin(p*3.7+d*.91)*.05;k[d]=y*(.35+b*.9+o*.35)+C*(a.active?.25:.55)}e.trails.unshift(k),e.trails.length>3&&(e.trails.length=3),r.save(),r.globalCompositeOperation="lighter";let m=l*.58,P=l*(.04+Math.min(.14,w*.1+b*.055));for(let d=e.trails.length-1;d>=0;d--){let y=e.trails[d],C=(.1+w*.32)*(1-d*.3);r.beginPath();for(let V=0;V<Ee;V++){let B=V/(Ee-1)*s,S=m+y[V]*P;V===0?r.moveTo(B,S):r.lineTo(B,S)}r.strokeStyle=zt(x,C),r.lineWidth=Math.max(.7,(.8+w*1.35)*(1-d*.2)*(s/480)),r.lineJoin="round",r.shadowColor=x,r.shadowBlur=4+b*8+o*5,r.stroke()}let _=tt,f=Math.max(1,s*.0035),h=Math.max(1.2,(s-f*(_-1))/_-f),u=l*(.06+Math.min(.2,w*.15+o*.06));for(let d=0;d<_;d++){let y=a.spectrum[d]||0;!a.active&&y<.01&&(y=.05+.05*Math.max(0,Math.sin(p*2.4+d*.55)));let C=Math.pow(se(y),.85)*(.35+w*.75),V=Math.max(1,C*u),B=d*(h+f),S=r.createLinearGradient(0,l,0,l-V);S.addColorStop(0,zt(pt,.08+w*.18)),S.addColorStop(.65,zt(It,.2+w*.3)),S.addColorStop(1,`rgba(74,222,128,${(.16+w*.42).toFixed(3)})`),r.fillStyle=S,r.shadowColor=x,r.shadowBlur=2+b*5,r.fillRect(B,l-V,h,V)}r.restore()}function $t(e){yt=0;let a=!1;for(let n=vt.length-1;n>=0;n--){let i=vt[n];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&vt.splice(n,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&Qa(t,i.node,i.accent,e);let r=ra(i.node),s=se(r.level*.52+r.peak*.42+r.kick*.55),l=fe(r.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",l.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||r.kick>.25),i.glowEl&&(i.glowEl.style.opacity=fe(.28+r.level*.32+l*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${i.accent})`:"")}vt.forEach(n=>{if(!n.el.isConnected)return;let i=n.el.closest(".pp-wgk");if(!i)return;let t=Ot.get(i);if(!t)return;let r=ra(t.node);i.style.setProperty("--wgk-level",r.level.toFixed(3)),i.style.setProperty("--wgk-peak",r.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",r.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,Ja(s,r,e));for(let s of t.meterList){if(!s.isConnected)continue;let l=qa.get(s);if(!l)continue;let p=Number(s.dataset.ppSet||"0");e-p>160&&l.set(r.level,Math.max(r.peak,r.kick)),s.style.setProperty("--wgk-pulse",se(r.level*.5+r.kick*.7).toFixed(3))}}),a?(Ft=0,yt=requestAnimationFrame($t)):(Ft+=1,Ft<40&&(yt=requestAnimationFrame($t)))}function Xa(){typeof requestAnimationFrame=="function"&&(yt||(Ft=0,yt=requestAnimationFrame($t)))}var fa={identifier:"com.riffbox.wam.pigment-grain",name:"PocketProd PigmentGrain",vendor:"PocketProd.",description:"Hybrid wavetable and granular polyphonic synth with stock or custom sample loading, real-time grain cloud, analog sub-oscillator and dual filters.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["instrument","synth","granular","wavetable","sample","pigments"],isInstrument:!0,website:"",hasAudioInput:!1,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!0,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},Za=e=>{let a=globalThis,n=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=n,r=Math.PI*2,s=(f,h,u)=>f<h?h:f>u?u:f,l=10,p=6,c=["Vox Pad","Glass Bell","Tape Choir","Noise Sweep"],b=["Saw","Square","Pulse","Triangle","Sine"],o=f=>{let h=f.value;return h^=h<<13,h^=h>>>17,h^=h<<5,f.value=h|0,(f.value>>>0)/4294967296},w=(f,h)=>{let u=Math.floor(h*2),d=new Float32Array(u),y={value:2654435769^f*7919+17},C=0;for(let B=0;B<u;B++){let S=B/h,I=S/2,g=0;if(f===0){let $=1+.004*Math.sin(r*4.7*S);for(let z=1;z<=7;z++){let ee=.25+Math.exp(-Math.pow(z-3-2*Math.sin(r*.3*S),2)/6);g+=Math.sin(r*110*z*$*S)*ee/z}g*=.45+.35*Math.sin(Math.PI*Math.min(1,I))}else if(f===1){let $=[1,2.01,2.98,4.07,5.42,6.81,8.53];for(let z=0;z<$.length;z++)g+=Math.sin(r*220*$[z]*S)*Math.exp(-S*(1.2+z*.85))/(1+z*.7);g*=.85}else if(f===2){for(let $=1;$<=9;$++){let z=1+.003*Math.sin(r*(.35+$*.07)*S+$),ee=.5+.5*Math.sin(r*.22*S+$*.4);g+=Math.sin(r*98*$*z*S+Math.sin(r*3*S))*ee/($+1)}g+=(o(y)-.5)*.08*(.5+.5*Math.sin(r*.4*S))}else{let $=0,z=400+6e3*(.5+.5*Math.sin(r*.62*S-1.2)),ee=1-Math.exp(-r*z/h);for(let be=0;be<1;be++)$+=ee*(o(y)*2-1-$),g+=$*.8;g+=Math.sin(r*70*S)*.2}let D=Math.min(1,B/480)*Math.min(1,(u-1-B)/480);g*=D,d[B]=g;let K=Math.abs(g);K>C&&(C=K)}let V=C>.001?.9/C:1;for(let B=0;B<u;B++)d[B]*=V;return d},x=(f,h,u)=>{let d=2*h-1,y=h<.5?.85:-.85,C=.2+u*.6,V=h<C?.9:-.6,B=1-4*Math.abs(h-.5),S=Math.sin(r*h),I=[d,y,V,B,S],g=f%5,D=(f+1)%5,K=I[g],$=I[D];return(K*(1-u)+$*u)*.9},k=(f,h,u,d,y,C,V)=>f.stage===0?0:(f.stage===1?(f.level+=1/Math.max(.002,h)/C,f.level>=1&&(f.level=1,f.stage=2)):f.stage===2?f.level+=(d-f.level)*Math.min(1,1/Math.max(.002,u)/C):f.stage===3?f.level+=(d-f.level)*.01:(f.level-=f.level/Math.max(.004,y)/C,f.level<=3e-4&&(f.level=0,f.stage=0)),f.level),m=(f,h,u,d,y,C)=>new t(f,Object.assign({type:"float",label:h,defaultValue:u,minValue:d,maxValue:y},C||{})),P=(f,h,u,d)=>new t(f,{type:"choice",label:h,defaultValue:u,minValue:0,maxValue:d.length-1,choices:d});class _ extends i{constructor(h){super(h),this._blocks=0,this._noiseSeed={value:7455653},this._custom=null,this._stock=[null,null,null,null],this.port.addEventListener("message",u=>{let d=u.data;d&&d.ppSample&&d.ppSample.data&&d.ppSample.data.length>8&&(this._custom={data:d.ppSample.data,sr:Number.isFinite(d.ppSample.sampleRate)?d.ppSample.sampleRate:a.sampleRate||48e3,name:typeof d.ppSample.name=="string"?d.ppSample.name.slice(0,48):"Custom"})})}_generateWamParameterInfo(){return{engine:P("engine","Engine",2,["Wavetable","Granular","Hybrid"]),sampleSource:P("sampleSource","Sample Source",0,["Stock","Custom"]),stockBank:P("stockBank","Stock Sample",0,c),wtWave:P("wtWave","Wavetable Wave",0,b),wtPos:m("wtPos","Wavetable Position",.35,0,1),wtLevel:m("wtLevel","Wavetable Level",.58,0,1),wtDetune:m("wtDetune","Wavetable Detune",8,0,40,{units:"ct"}),grainLevel:m("grainLevel","Granular Level",.72,0,1),grainSize:m("grainSize","Grain Size",110,15,500,{units:"ms"}),density:m("density","Grain Density",16,2,48,{units:"gr/s"}),position:m("position","Sample Position",.2,0,1),spray:m("spray","Position Spray",.35,0,1),grainPitch:m("grainPitch","Grain Pitch",0,-24,24,{units:"st",discreteStep:1}),grainSpread:m("grainSpread","Grain Stereo Spread",.7,0,1),subLevel:m("subLevel","Sub Level",.42,0,1),subWave:P("subWave","Sub Wave",0,["Sine","Triangle","Saw"]),subOct:P("subOct","Sub Octave",0,["-1 Oct","-2 Oct"]),f1Type:P("f1Type","Filter 1 Type",0,["Low Pass","Band Pass","High Pass","Notch"]),f1Cutoff:m("f1Cutoff","Filter 1 Cutoff",2600,30,18e3,{units:"Hz",exponent:.6}),f1Res:m("f1Res","Filter 1 Resonance",.25,0,1),f2Type:P("f2Type","Filter 2 Type",2,["Low Pass","Band Pass","High Pass","Notch"]),f2Cutoff:m("f2Cutoff","Filter 2 Cutoff",7e3,30,18e3,{units:"Hz",exponent:.6}),f2Res:m("f2Res","Filter 2 Resonance",.15,0,1),filterRoute:P("filterRoute","Filter Routing",1,["Serial","Parallel"]),filterMix:m("filterMix","Parallel Mix",.5,0,1),ampA:m("ampA","Amp Attack",.01,0,1),ampD:m("ampD","Amp Decay",.3,0,1),ampS:m("ampS","Amp Sustain",.75,0,1),ampR:m("ampR","Amp Release",.35,0,1),modA:m("modA","Filter Env Attack",.008,0,1),modD:m("modD","Filter Env Decay",.28,0,1),modS:m("modS","Filter Env Sustain",.25,0,1),modR:m("modR","Filter Env Release",.3,0,1),envAmt:m("envAmt","Filter Env Amount",.45,0,1),master:m("master","Master",.8,0,1)}}_initialize(){super._initialize(),this._sr=a.sampleRate||48e3,this._voices=[];for(let h=0;h<l;h++){let u=[];for(let d=0;d<p;d++)u.push({on:!1,pos:0,inc:0,age:0,len:1,panL:.7,panR:.7,total:1});this._voices.push({active:!1,pitch:60,freq:261.6,vel:.8,gate:!1,age:0,ph1:0,ph2:0,sub:0,spawn:0,grains:u,grainNext:0,ic1:new Float32Array(4),ic2:new Float32Array(4),amp:{stage:0,level:0},mod:{stage:0,level:0}})}this._age=0,this._seed={value:625341585},this._sampleRef=null,this._sampleLen=0,this._stockKey=-1}_noteOn(h,u){let d=null,y=null;for(let C=0;C<l;C++){let V=this._voices[C];if(!V.active){d=V;break}(!y||V.age<y.age)&&(y=V)}d||(d=y),d.active=!0,d.pitch=h,d.freq=440*Math.pow(2,(h-69)/12),d.vel=s(u,.05,1),d.gate=!0,d.age=++this._age,d.ph1=0,d.ph2=0,d.sub=0,d.spawn=0,d.grainNext=0;for(let C of d.grains)C.on=!1;d.ic1.fill(0),d.ic2.fill(0),d.amp.stage=1,d.amp.level=0,d.mod.stage=1,d.mod.level=0}_noteOff(h){for(let u=0;u<l;u++){let d=this._voices[u];d.active&&d.gate&&d.pitch===h&&(d.gate=!1,d.amp.stage!==0&&(d.amp.stage=4),d.mod.stage!==0&&(d.mod.stage=4))}}_allOff(){for(let h=0;h<l;h++){let u=this._voices[h];u.active=!1,u.gate=!1,u.amp.stage=0,u.amp.level=0,u.mod.stage=0,u.mod.level=0;for(let d of u.grains)d.on=!1}}_onMidi(h){let u=h&&h.bytes;if(!u||u.length<2)return;let d=u[0]&240,y=u[1]&127,C=u[2]==null?0:u[2]&127;d===144&&C>0?this._noteOn(y,C/127):d===128||d===144&&C===0?this._noteOff(y):d===176&&(y===123||y===120)&&this._allOff()}_selectSample(h,u){if(h===1&&this._custom&&this._custom.data.length>8){this._sampleRef=this._custom.data,this._sampleLen=this._custom.data.length,this._sampleRate=this._custom.sr;return}(this._stockKey!==u||!this._stock[u])&&(this._stock[u]=w(u,this._sr),this._stockKey=u),this._sampleRef=this._stock[u],this._sampleLen=this._sampleRef.length,this._sampleRate=this._sr}_process(h,u,d,y){let C=y[0];if(!C||C.length===0)return;let V=C[0],B=C.length>1?C[1]:null,S=this._sr,I=this._parameterInterpolators,g=de=>I[de]?I[de].values[h]:0,D=s(Math.round(g("engine")),0,2),K=s(Math.round(g("sampleSource")),0,1),$=s(Math.round(g("stockBank")),0,3);this._selectSample(K,$);let z=this._sampleRef,ee=this._sampleLen,be=this._sampleRate||S,Me=s(Math.round(g("wtWave")),0,4),Se=s(g("wtPos"),0,1),$e=s(g("wtLevel"),0,1)*(D===1?.08:1),at=s(g("wtDetune"),0,40),M=s(g("grainLevel"),0,1)*(D===0?1e-4:1.2),A=s(g("grainSize"),15,500),F=s(g("density"),2,48),q=s(g("position"),0,1),H=s(g("spray"),0,1),J=s(g("grainPitch"),-24,24),Ne=s(g("grainSpread"),0,1),we=s(g("subLevel"),0,1),Ge=s(Math.round(g("subWave")),0,2),nt=Math.round(g("subOct"))===0?.5:.25,xe=s(Math.round(g("f1Type")),0,3),rt=s(g("f1Cutoff"),30,S*.42),dt=s(g("f1Res"),0,1),ve=s(Math.round(g("f2Type")),0,3),st=s(g("f2Cutoff"),30,S*.42),ut=s(g("f2Res"),0,1),Ye=Math.round(g("filterRoute"))===1,Qe=s(g("filterMix"),0,1),Ve=[.002+Math.pow(s(g("ampA"),0,1),2)*3,.004+Math.pow(s(g("ampD"),0,1),2)*3,s(g("ampS"),0,1),.005+Math.pow(s(g("ampR"),0,1),2)*4],Be=[.002+Math.pow(s(g("modA"),0,1),2)*3,.004+Math.pow(s(g("modD"),0,1),2)*3,s(g("modS"),0,1),.005+Math.pow(s(g("modR"),0,1),2)*4],Je=s(g("envAmt"),0,1),He=s(g("master"),0,1)*.65,it=.35+dt*12,Xe=.35+ut*12,gt=F/S,_t=Math.max(32,A*.001*S),Pe=Math.pow(2,(J+0)/12+0)*(be/S),Et=this._voices,v=this._seed;for(let de=h;de<u;de++){let mt=0,Ae=0;for(let ot=0;ot<l;ot++){let R=Et[ot];if(!R.active)continue;let Mt=k(R.amp,Ve[0],Ve[1],Ve[2],Ve[3],S,R.gate),E=k(R.mod,Be[0],Be[1],Be[2],Be[3],S,R.gate);if(R.amp.stage===0){R.active=!1;for(let U of R.grains)U.on=!1;continue}let L=E*Je*5,T=s(rt*Math.pow(2,L),25,S*.44),W=s(st*Math.pow(2,L),25,S*.44),j=Math.tan(Math.PI*T/S),ae=1/it,G=1/(1+j*(j+ae)),X=j*G,O=j*X,oe=Math.tan(Math.PI*W/S),Te=1/Xe,ue=1/(1+oe*(oe+Te)),te=oe*ue,Ce=oe*te,ge=R.freq*Math.pow(2,at/1200),ke=R.freq/Math.pow(2,at/1200);R.ph1+=ge/S,R.ph1>=1&&(R.ph1-=Math.floor(R.ph1)),R.ph2+=ke/S,R.ph2>=1&&(R.ph2-=Math.floor(R.ph2));let et=(x(Me,R.ph1,Se)+x(Me,R.ph2,Se)*.65)*.55*$e,le=et*.82,De=et*.72;for(R.spawn+=gt*(ot%2===0,1);R.spawn>=1;){R.spawn-=1;let U=null;for(let je=0;je<p;je++)if(!R.grains[je].on){U=R.grains[je];break}U||(U=R.grains[R.grainNext%p],R.grainNext++);let Q=Math.pow(2,(R.pitch-60)/12+J/12),he=s((q+(o(v)-.5)*H*.9)*ee,0,Math.max(0,ee-2)),qe=(o(v)*2-1)*Ne;U.on=!0,U.pos=he,U.inc=Math.max(.01,Q*(be/S)*(1+(o(v)-.5)*.004)),U.age=0,U.len=_t*(.75+o(v)*.5),U.total=U.len,U.panL=Math.cos((qe+1)*Math.PI*.25),U.panR=Math.sin((qe+1)*Math.PI*.25)}let Le=0,ht=0,Ie=R.grains.length;for(let U=0;U<Ie;U++){let Q=R.grains[U];if(!Q.on)continue;let he=Q.pos|0;if(he<0||he+1>=ee){Q.on=!1;continue}let qe=Q.pos-he,je=z[he]+(z[he+1]-z[he])*qe,St=Math.sin(Math.PI*(Q.age/Q.total)),xt=je*St;Le+=xt*Q.panL,ht+=xt*Q.panR,Q.pos+=Q.inc,Q.age+=1,Q.age>=Q.total&&(Q.on=!1)}le+=Le*M*.75,De+=ht*M*.75,R.sub+=R.freq*nt/S,R.sub>=1&&(R.sub-=Math.floor(R.sub));let ye=Math.sin(r*R.sub);Ge===1?ye=1-4*Math.abs(R.sub-.5):Ge===2&&(ye=2*R.sub-1),le+=ye*we*.55,De+=ye*we*.55;let _e=R.ic1[0],ne=R.ic1[1],ce=R.ic1[2],ie=R.ic1[3],me=le-ne,Y=G*_e+X*me,re=ne+X*_e+O*me;_e=2*Y-_e,ne=2*re-ne;let ft=xe===0?re:xe===1?Y:xe===2?le-ae*Y-re:le-ae*Y;me=De-ie,Y=G*ce+X*me,re=ie+X*ce+O*me,ce=2*Y-ce,ie=2*re-ie;let bt=xe===0?re:xe===1?Y:xe===2?De-ae*Y-re:De-ae*Y;R.ic1[0]=_e,R.ic1[1]=ne,R.ic1[2]=ce,R.ic1[3]=ie;let wt=Ye?le:ft,N=Ye?De:bt;_e=R.ic2[0],ne=R.ic2[1],ce=R.ic2[2],ie=R.ic2[3],me=wt-ne,Y=ue*_e+te*me,re=ne+te*_e+Ce*me,_e=2*Y-_e,ne=2*re-ne;let Z=ve===0?re:ve===1?Y:ve===2?wt-Te*Y-re:wt-Te*Y;me=N-ie,Y=ue*ce+te*me,re=ie+te*ce+Ce*me,ce=2*Y-ce,ie=2*re-ie;let We=ve===0?re:ve===1?Y:ve===2?N-Te*Y-re:N-Te*Y;R.ic2[0]=_e,R.ic2[1]=ne,R.ic2[2]=ce,R.ic2[3]=ie;let Re=Ye?ft*(1-Qe)+Z*Qe:Z,Ue=Ye?bt*(1-Qe)+We*Qe:We,ze=Mt*R.vel;mt+=Re*ze,Ae+=Ue*ze}let pe=Math.tanh(mt*He*1.3)*.9,Ze=Math.tanh(Ae*He*1.3)*.9;V[de]=Number.isFinite(pe)?pe:0,B&&(B[de]=Number.isFinite(Ze)?Ze:0)}if(this._blocks++,this._blocks>=8){this._blocks=0;try{this.port.postMessage({__ppMeter:{active:this._voices.some(de=>de.active)}})}catch{}}}}if(!n.PocketProdPigmentGrainProcessor){n.PocketProdPigmentGrainProcessor=_;try{a.registerProcessor(e,_)}catch(f){console.warn(f)}}return _},Tt=class extends Qt{static async addModules(a,n){await super.addModules(a,n),await Oe(a.audioWorklet,Za,n)}constructor(a){super(a,{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}})}async setParameterValues(a){await super.setParameterValues(a);for(let n of Object.keys(a))this._onEvent({type:"wam-automation",data:a[n]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let n of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[n]})}},Ut=class extends jt{constructor(a,n){super(a,n),Object.assign(this._descriptor,fa)}async createAudioNode(){await Tt.addModules(this.audioContext,this.moduleId);let a=new Tt(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,n={},i={};try{let[E,L]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);n=E||{},i=L||{}}catch(E){console.warn("PigmentGrain GUI could not read parameters",E)}let t=new Map;for(let E of Object.values(n)){if(!E||typeof E!="object")continue;let L=typeof E.id=="string"&&E.id?E.id:"";L&&t.set(L,{...E,id:L})}let r=E=>{let L=i[E]?.value;return Number.isFinite(L)?L:t.get(E)?.defaultValue??0},s=E=>Math.max(0,Math.min(1,Number.isFinite(E)?E:0)),l=(E,L)=>{t.get(E)&&Promise.resolve(a.setParameterValues({[E]:{id:E,value:L,normalized:!1}})).catch(()=>{})},p="#f472b6",c="#818cf8",b=ma({title:"PigmentGrain",subtitle:"GRANULAR SYNTHESIS",tagline:"Wavetable + granular sample cloud \xB7 dual filters \xB7 sub oscillator \xB7 granular particle engine.",accent:p,variant:"obsidian",screws:!0,presetId:fa.identifier,presets:[{name:"Granular Cloud",values:{engine:1,sampleSource:0,stockBank:2,wtWave:0,wtPos:.35,wtLevel:.5,wtDetune:8,grainLevel:.86,grainSize:150,density:24,position:.3,spray:.55,grainPitch:0,grainSpread:.9,subLevel:.22,subWave:0,subOct:0,f1Type:0,f1Cutoff:3200,f1Res:.22,f2Type:2,f2Cutoff:7200,f2Res:.12,filterRoute:1,filterMix:.5,ampA:.22,ampD:.5,ampS:.75,ampR:.68,modA:.2,modD:.45,modS:.4,modR:.45,envAmt:.38,master:.78}},{name:"FM Glass Keys",values:{engine:2,sampleSource:0,stockBank:1,wtWave:4,wtPos:.62,wtLevel:.55,wtDetune:6,grainLevel:.7,grainSize:70,density:32,position:.08,spray:.15,grainPitch:12,grainSpread:.65,subLevel:.12,subWave:0,subOct:0,f1Type:0,f1Cutoff:4800,f1Res:.28,f2Type:2,f2Cutoff:8200,f2Res:.15,filterRoute:1,filterMix:.45,ampA:.004,ampD:.24,ampS:.06,ampR:.42,modA:.004,modD:.2,modS:.08,modR:.3,envAmt:.58,master:.8}},{name:"Ambient Tape Pad",values:{engine:2,sampleSource:0,stockBank:0,wtWave:0,wtPos:.3,wtLevel:.48,wtDetune:14,grainLevel:.76,grainSize:200,density:14,position:.22,spray:.42,grainPitch:0,grainSpread:.88,subLevel:.28,subWave:1,subOct:0,f1Type:0,f1Cutoff:1500,f1Res:.2,f2Type:2,f2Cutoff:6200,f2Res:.12,filterRoute:1,filterMix:.5,ampA:.42,ampD:.5,ampS:.84,ampR:.72,modA:.32,modD:.45,modS:.45,modR:.45,envAmt:.28,master:.78}},{name:"Evolving Texture",values:{engine:2,sampleSource:0,stockBank:3,wtWave:1,wtPos:.5,wtLevel:.5,wtDetune:18,grainLevel:.82,grainSize:110,density:20,position:.35,spray:.68,grainPitch:0,grainSpread:.92,subLevel:.18,subWave:0,subOct:0,f1Type:0,f1Cutoff:2100,f1Res:.36,f2Type:1,f2Cutoff:3600,f2Res:.25,filterRoute:0,filterMix:.35,ampA:.3,ampD:.5,ampS:.8,ampR:.62,modA:.26,modD:.5,modS:.35,modR:.4,envAmt:.6,master:.78}},{name:"Wavetable Pad",values:{engine:0,sampleSource:0,stockBank:0,wtWave:0,wtPos:.35,wtLevel:.74,wtDetune:14,grainLevel:.1,grainSize:110,density:16,position:.2,spray:.35,grainPitch:0,grainSpread:.7,subLevel:.35,subWave:1,subOct:0,f1Type:0,f1Cutoff:1500,f1Res:.22,f2Type:2,f2Cutoff:6800,f2Res:.12,filterRoute:1,filterMix:.5,ampA:.38,ampD:.45,ampS:.82,ampR:.55,modA:.35,modD:.4,modS:.45,modR:.4,envAmt:.3,master:.78}},{name:"Deep Sub Bass",values:{engine:0,sampleSource:0,stockBank:0,wtWave:1,wtPos:.4,wtLevel:.7,wtDetune:4,grainLevel:.1,grainSize:110,density:16,position:.2,spray:.3,grainPitch:0,grainSpread:.6,subLevel:.82,subWave:0,subOct:1,f1Type:0,f1Cutoff:520,f1Res:.2,f2Type:2,f2Cutoff:3200,f2Res:.08,filterRoute:0,filterMix:.35,ampA:.005,ampD:.3,ampS:.85,ampR:.16,modA:.005,modD:.2,modS:.25,modR:.2,envAmt:.35,master:.82}},{name:"Choir Grain Pad",values:{engine:2,sampleSource:0,stockBank:2,wtWave:0,wtPos:.3,wtLevel:.35,wtDetune:9,grainLevel:.78,grainSize:180,density:18,position:.25,spray:.4,grainPitch:0,grainSpread:.9,subLevel:.25,subWave:0,subOct:0,f1Type:0,f1Cutoff:2200,f1Res:.2,f2Type:2,f2Cutoff:6800,f2Res:.12,filterRoute:1,filterMix:.5,ampA:.25,ampD:.5,ampS:.8,ampR:.6,modA:.2,modD:.4,modS:.45,modR:.4,envAmt:.35,master:.78}},{name:"Granular Pluck",values:{engine:1,sampleSource:0,stockBank:1,wtWave:0,wtPos:.3,wtLevel:.45,wtDetune:6,grainLevel:.85,grainSize:55,density:34,position:.06,spray:.12,grainPitch:12,grainSpread:.55,subLevel:.15,subWave:0,subOct:0,f1Type:0,f1Cutoff:3800,f1Res:.3,f2Type:2,f2Cutoff:7600,f2Res:.15,filterRoute:1,filterMix:.45,ampA:.004,ampD:.2,ampS:.05,ampR:.32,modA:.004,modD:.16,modS:.06,modR:.24,envAmt:.55,master:.8}},{name:"Hollow Drone",values:{engine:2,sampleSource:0,stockBank:3,wtWave:3,wtPos:.42,wtLevel:.42,wtDetune:11,grainLevel:.72,grainSize:240,density:10,position:.45,spray:.5,grainPitch:-12,grainSpread:.85,subLevel:.4,subWave:0,subOct:0,f1Type:0,f1Cutoff:900,f1Res:.3,f2Type:3,f2Cutoff:2400,f2Res:.2,filterRoute:0,filterMix:.3,ampA:.35,ampD:.5,ampS:.85,ampR:.7,modA:.3,modD:.45,modS:.5,modR:.4,envAmt:.3,master:.76}}]}),o=b.root,w=b.body;o.classList.add("pp-pg"),o.style.background="radial-gradient(120% 90% at 14% 0%, rgba(217,70,239,0.30), transparent 58%), radial-gradient(100% 85% at 88% 4%, rgba(99,102,241,0.28), transparent 60%), linear-gradient(165deg, #180b2d 0%, #090516 52%, #150823 100%)",o.style.borderColor="rgba(192,132,252,0.30)",o.style.boxShadow="0 12px 28px rgba(4,0,18,0.5)",o.style.setProperty("--wgk-ink","#fbeaff"),o.style.setProperty("--wgk-ink-soft","#b9a4d9"),o.style.setProperty("--wgk-line","rgba(192,132,252,0.24)"),o.style.setProperty("--wgk-inset","rgba(10,4,24,0.5)"),o.style.setProperty("--wgk-value-bg","rgba(12,5,28,0.9)"),ct("pp-pg-style",`.pp-pg .pp-wgk-tagline{color:#c4b5e8;}
.pp-pg-canvas{display:block;width:100%;height:auto;border-radius:14px;border:1px solid rgba(244,114,182,0.30);background:#070312;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 20px rgba(2,0,12,0.5);}
.pp-pg-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.26);background:linear-gradient(180deg, rgba(54,20,84,0.5), rgba(18,8,34,0.62));font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8.5px;font-weight:700;color:#f5d0fe;letter-spacing:0.03em;}
.pp-pg-meta span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-pg-meta span:last-child{flex:none;white-space:nowrap;color:#f0abfc;}
.pp-pg-field{display:flex;flex-direction:column;gap:4px;min-width:0;}
.pp-pg-fieldlabel{font-size:8px;font-weight:700;letter-spacing:0.11em;text-transform:uppercase;color:#b9a4d9;line-height:1.2;}
.pp-pg-card{display:flex;flex-direction:column;gap:7px;min-width:0;padding:9px;border-radius:12px;border:1px solid rgba(192,132,252,0.20);background:linear-gradient(180deg, rgba(40,18,64,0.42), rgba(11,5,24,0.46));}
.pp-pg-cardtitle{display:flex;align-items:center;gap:6px;font-size:8.5px;font-weight:700;letter-spacing:0.13em;text-transform:uppercase;color:#f0abfc;}
.pp-pg-cardtitle::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;flex:none;}
.pp-pg-readout{display:flex;flex-direction:column;gap:3px;min-width:0;padding:7px 9px;border-radius:9px;border:1px solid rgba(192,132,252,0.22);background:rgba(8,3,20,0.48);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:9px;line-height:1.35;color:#e9d5ff;overflow-wrap:anywhere;}
.pp-pg-readoutsmall{font-size:8px;color:#a78bfa;}
.pp-pg-loadbtn{min-height:42px;padding:0 12px;border-radius:10px;border:1px solid rgba(244,114,182,0.55);background:linear-gradient(180deg, rgba(244,114,182,0.22), rgba(126,34,206,0.18));color:#fff0fb;font-family:inherit;font-size:11px;font-weight:700;letter-spacing:0.03em;cursor:pointer;touch-action:manipulation;box-shadow:0 0 14px rgba(244,114,182,0.18), inset 0 1px 0 rgba(255,255,255,0.2);}
.pp-pg-loadbtn:active{transform:translateY(1px);}
.pp-pg-hint{font-size:9px;line-height:1.4;color:#a99bc4;}
.pp-pg .pp-wgk-btns .pp-wgk-btn{font-weight:700;}
@media (max-width:350px){.pp-pg .pp-wgk-title-wrap{flex-basis:100%;}.pp-pg .pp-wgk-subtitle{text-align:left;}.pp-pg .pp-wgk-tagline{font-size:8.5px;}.pp-pg .pp-wgk-btns--segment .pp-wgk-btn{padding-left:1px;padding-right:1px;font-size:8px;letter-spacing:0;}}`);let x=document.createElement("canvas");x.width=480,x.height=240,x.className="pp-pg-canvas",x.setAttribute("aria-label","PigmentGrain live granular particle cloud visualizer"),w.appendChild(x);let k=document.createElement("div");k.className="pp-pg-meta";let m=document.createElement("span");m.textContent="ENGINE HYBRID \xB7 PARTICLE CLOUD";let P=document.createElement("span");P.textContent="GRAIN 110 ms \xB7 16 /s",k.append(m,P),w.appendChild(k);let _=new Map,f=new Map,h=new Map,u=E=>`${Math.round(E*100)}%`,d=E=>E>=1e3?`${(E/1e3).toFixed(2)} kHz`:`${Math.round(E)} Hz`,y=E=>`${Math.round(E)} ms`,C=E=>`${Math.round(E*1e3)} ms`,V=E=>`${Math.round(E)} ct`,B=E=>`${E.toFixed(1)} /s`,S=E=>`${E>=0?"+":""}${Math.round(E)} st`,I=(E,L,T,W,j=56,ae="obsidian",G)=>{let X=t.get(L);if(!X)return null;let O=ha(a,X,r(L),{accent:T,format:W,size:j,cap:ae,label:G});return _.set(L,O),E.appendChild(O.el),O},g=(E,L,T,{accent:W=p,columns:j=0,label:ae=!0,variant:G="segment",noLabel:X=!1}={})=>{let O=t.get(L);if(!O)return null;let oe=Array.isArray(O.choices)&&O.choices.length?O.choices:T;if(!oe||!oe.length)return null;let Te=j||Math.min(oe.length,4),ue=Ht(oe,Math.max(0,Math.min(oe.length-1,Math.round(r(L)))),{accent:W,variant:G,columns:Te,ariaLabel:O.label||ae||L,node:a,paramId:L,defaultIndex:Math.round(O.defaultValue??0),onChange:te=>l(L,te)});if(f.set(L,ue),h.set(L,te=>ue.setIndex(Math.round(te))),X)E.appendChild(ue.el);else{let te=document.createElement("div");te.className="pp-pg-field";let Ce=document.createElement("span");Ce.className="pp-pg-fieldlabel",Ce.textContent=O.label||L,te.append(Ce,ue.el),E.appendChild(te)}return ue},D=["ENGINE","GRAIN","SAMPLE","FILTER","ENV"],K=[],$=Ht(D,0,{accent:p,variant:"segment",columns:5,ariaLabel:"PigmentGrain editor sections",onChange:E=>{K.forEach((L,T)=>{L.style.display=T===E?"":"none"})}});w.appendChild($.el);let z=()=>{let E=document.createElement("div");return E.style.cssText="display:none;flex-direction:column;gap:8px;min-width:0;",K.push(E),w.appendChild(E),E},ee=z();g(ee,"engine",["Wavetable","Granular","Hybrid"],{columns:3,noLabel:!0}),g(ee,"wtWave",["Sine","Saw","Square","Triangle"],{accent:c,columns:4});let be=Fe(3,{gap:"8px 6px",narrowCols:3});I(be,"wtPos",c,u,54,"obsidian","Position"),I(be,"wtLevel",c,u,54,"obsidian","Level"),I(be,"wtDetune","#a78bfa",V,54,"obsidian","Detune"),ee.appendChild(be);let Me=document.createElement("div");Me.className="pp-pg-card";let Se=document.createElement("div");Se.className="pp-pg-cardtitle",Se.textContent="Sub Oscillator & Output",Me.appendChild(Se);let $e=Fe(2,{gap:"8px 8px",narrowCols:2});I($e,"subLevel","#a78bfa",u,54),I($e,"master","#f2ede2",u,54),Me.appendChild($e),g(Me,"subWave",["Sine","Triangle","Saw"],{accent:"#a78bfa",columns:3}),g(Me,"subOct",["-1 Oct","-2 Oct"],{accent:"#a78bfa",columns:2}),ee.appendChild(Me);let at=z(),M=Fe(3,{gap:"9px 6px",narrowCols:2});I(M,"grainLevel",p,u,58),I(M,"grainSize","#f0abfc",y,58),I(M,"density","#c084fc",B,58),I(M,"position","#a78bfa",u,58),I(M,"spray","#22d3ee",u,58),I(M,"grainPitch","#f472b6",S,58),I(M,"grainSpread","#818cf8",u,58,"obsidian","Spread"),at.appendChild(M);let A=document.createElement("div");A.className="pp-pg-hint",A.textContent="Drag particles in the cloud above or turn the knobs to move the sample window, scatter and pitch the grains.",at.appendChild(A);let F=z(),q=null;q=g(F,"sampleSource",["Stock","Custom"],{columns:2,noLabel:!0}),g(F,"stockBank",["Soft Pad","Glass Bell","Vocal Ah","Choir","Metallic","Tape Choir"],{accent:c,columns:3});let H=document.createElement("div");H.className="pp-pg-readout";let J=document.createElement("span");J.textContent=`Loaded: ${r("sampleSource")===1?"Custom sample":"Stock"} \xB7 press a key in the Piano Roll to audition`;let Ne=document.createElement("span");Ne.className="pp-pg-readoutsmall",Ne.textContent="WAV / AIFF / MP3 up to 4 seconds is trimmed, normalised and sent to the grain engine.",H.append(J,Ne),F.appendChild(H);let we=document.createElement("input");we.type="file",we.accept="audio/*",we.style.display="none";let Ge=document.createElement("button");Ge.type="button",Ge.className="pp-pg-loadbtn",Ge.textContent="Load Custom Sample",Ge.addEventListener("click",()=>we.click()),we.addEventListener("change",async()=>{let E=we.files&&we.files[0];if(we.value="",!!E)try{let L=await this.audioContext.decodeAudioData(await E.arrayBuffer()),T=Math.min(L.length,Math.floor(L.sampleRate*4)),W=new Float32Array(T);for(let G=0;G<L.numberOfChannels;G++){let X=L.getChannelData(G);for(let O=0;O<T;O++)W[O]+=X[O]/L.numberOfChannels}let j=0;for(let G=0;G<T;G++)j=Math.max(j,Math.abs(W[G]));let ae=j>1e-4?.9/j:1;for(let G=0;G<T;G++)W[G]*=ae;a.port.postMessage({ppSample:{data:W,sampleRate:L.sampleRate,name:E.name.slice(0,48)}}),l("sampleSource",1),q&&q.setIndex(1),h.has("sampleSource")&&h.get("sampleSource")(1),J.textContent=`Loaded: ${E.name} \xB7 ${(T/L.sampleRate).toFixed(1)} s`}catch(L){console.warn("PigmentGrain sample decode failed",L),J.textContent="Could not decode that audio file."}}),F.append(Ge,we);let nt=z(),xe=document.createElement("div");xe.className="pp-pg-card";let rt=document.createElement("div");rt.className="pp-pg-cardtitle",rt.textContent="Filter 1",rt.style.color="#22d3ee",xe.appendChild(rt),g(xe,"f1Type",["Low Pass","Band Pass","High Pass","Notch"],{accent:"#22d3ee",columns:4});let dt=Fe(2,{gap:"8px 8px",narrowCols:2});I(dt,"f1Cutoff","#22d3ee",d,58),I(dt,"f1Res","#22d3ee",u,58),xe.appendChild(dt),nt.appendChild(xe);let ve=document.createElement("div");ve.className="pp-pg-card";let st=document.createElement("div");st.className="pp-pg-cardtitle",st.textContent="Filter 2",st.style.color="#fbbf24",ve.appendChild(st),g(ve,"f2Type",["Low Pass","Band Pass","High Pass","Notch"],{accent:"#fbbf24",columns:4});let ut=Fe(2,{gap:"8px 8px",narrowCols:2});I(ut,"f2Cutoff","#fbbf24",d,58),I(ut,"f2Res","#fbbf24",u,58),ve.appendChild(ut),nt.appendChild(ve),g(nt,"filterRoute",["Serial","Parallel"],{accent:"#f2ede2",columns:2,noLabel:!0});let Ye=Fe(1,{gap:"8px",narrowCols:1});I(Ye,"filterMix","#f2ede2",u,56),nt.appendChild(Ye);let Qe=z(),Ve=document.createElement("div");Ve.className="pp-pg-card";let Be=document.createElement("div");Be.className="pp-pg-cardtitle",Be.textContent="Amp Envelope",Be.style.color=p,Ve.appendChild(Be);let Je=Fe(4,{gap:"7px 5px",narrowCols:2});I(Je,"ampA",p,C,48,"obsidian","Attack"),I(Je,"ampD",p,C,48,"obsidian","Decay"),I(Je,"ampS",p,u,48,"obsidian","Sustain"),I(Je,"ampR",p,C,48,"obsidian","Release"),Ve.appendChild(Je),Qe.appendChild(Ve);let He=document.createElement("div");He.className="pp-pg-card";let it=document.createElement("div");it.className="pp-pg-cardtitle",it.textContent="Filter Envelope",it.style.color="#22d3ee",He.appendChild(it);let Xe=Fe(4,{gap:"7px 5px",narrowCols:2});I(Xe,"modA","#22d3ee",C,48,"obsidian","Attack"),I(Xe,"modD","#22d3ee",C,48,"obsidian","Decay"),I(Xe,"modS","#22d3ee",u,48,"obsidian","Sustain"),I(Xe,"modR","#22d3ee",C,48,"obsidian","Release"),He.appendChild(Xe);let gt=Fe(2,{gap:"8px 8px",narrowCols:2});I(gt,"envAmt","#22d3ee",u,56),I(gt,"master","#f2ede2",u,56),He.appendChild(gt),Qe.appendChild(He),K[0].style.display="";let _t=E=>{let L=E&&E.detail&&E.detail.data;if(!L||!L.id)return;let T=t.get(L.id);if(!T)return;let W=Number(L.value);if(!Number.isFinite(W))return;L.normalized&&(W=T.minValue+W*(T.maxValue-T.minValue));let j=_.get(L.id);j&&j.setFromCode(W);let ae=h.get(L.id);ae&&ae(W)};a.addEventListener("wam-automation",_t);let Pe=(E,L)=>{let T=_.get(E);return T&&Number.isFinite(T.getValue())?T.getValue():r(E)||L},Et=(E,L)=>{let T=f.get(E);return T?T.getIndex():Math.round(r(E)||L)},v=x.getContext("2d"),de=0,mt=!0,Ae=0,pe=0,Ze=E=>E-Math.floor(E),ot=(E,L,T)=>{let W=T-Math.floor(T);if(E===0)return Math.sin(W*Math.PI*2);if(E===1)return 2*W-1;if(E===2)return W<.5?1:-1;if(E===3)return 1-4*Math.abs(W-.5);let j=1+L*2.4;return Math.sin(W*Math.PI*2+Math.sin(W*Math.PI*2*j)*L*1.8)},R=(E,L,T,W,j)=>{let G=`ENGINE ${["WAVETABLE","GRANULAR","HYBRID"][Math.max(0,Math.min(2,E))]||"HYBRID"} \xB7 PARTICLE CLOUD`;m.textContent!==G&&(m.textContent=G);let X=`GRAIN ${Math.round(L)} ms \xB7 ${Math.round(T)} /s \xB7 ${W>=0?"+":""}${Math.round(W)} st`;P.textContent!==X&&(P.textContent=X)},Mt=()=>{if(!mt)return;Ae+=.016;let L=(typeof a.getMeterState=="function"?a.getMeterState()||{}:{}).active?1:0;pe+=(L-pe)*.12;let T=Et("engine",2),W=Et("wtWave",0),j=s(Pe("wtPos",.35)),ae=s(Pe("wtLevel",.58)),G=Pe("wtDetune",8),X=s(Pe("grainLevel",.72)),O=Math.max(15,Pe("grainSize",110)),oe=Math.max(2,Pe("density",16)),Te=s(Pe("position",.2)),ue=s(Pe("spray",.35)),te=Pe("grainPitch",0),Ce=s(Pe("grainSpread",.7));if(R(T,O,oe,te,ue),v){let ge=x.width,ke=x.height;v.clearRect(0,0,ge,ke);let et=v.createRadialGradient(ge*.5,ke*.48,12,ge*.5,ke*.48,ge*.72);et.addColorStop(0,"#24103e"),et.addColorStop(.55,"#0d0620"),et.addColorStop(1,"#05020e"),v.fillStyle=et,v.fillRect(0,0,ge,ke),v.strokeStyle="rgba(167,139,250,0.09)",v.lineWidth=1;for(let N=1;N<6;N++){let Z=ke/6*N;v.beginPath(),v.moveTo(0,Z),v.lineTo(ge,Z),v.stroke()}for(let N=1;N<8;N++){let Z=ge/8*N;v.beginPath(),v.moveTo(Z,0),v.lineTo(Z,ke),v.stroke()}let le=26,De=26,Le=ge-le-De,ht=ke-42,Ie=le+Te*Le,ye=26+ht*.5;[{offset:-.34,amp:.26,color:"rgba(129,140,248,0.22)",lw:1.4,shift:0},{offset:0,amp:.38,color:"rgba(244,114,182,0.32)",lw:1.8,shift:.25},{offset:.34,amp:.24,color:"rgba(103,232,249,0.16)",lw:1.2,shift:-.3}].forEach((N,Z)=>{let We=Z%2;v.beginPath();for(let Re=0;Re<=180;Re++){let Ue=Re/180,ze=Ue*(1.4+G/32)*(1+We*.35)+Ae*(.18+We*.07)+N.shift+j*.6,U=Math.sin(Ue*Math.PI)**.7,Q=ye+(N.offset+ot(W,j,ze)*.18*U)*ht+Math.sin(ze*Math.PI*2)*3,he=le+Ue*Le;Re===0?v.moveTo(he,Q):v.lineTo(he,Q)}v.strokeStyle=N.color,v.lineWidth=N.lw,v.stroke()});let ne=ke-30;v.fillStyle="rgba(8,3,22,0.55)",v.fillRect(le,ne-7,Le,18),v.strokeStyle="rgba(192,132,252,0.22)",v.strokeRect(le+.5,ne-6.5,Le-1,17),v.beginPath();for(let N=0;N<=120;N++){let Z=N/120,We=Math.sin(Z*Math.PI)**.4,Re=ne+2+Math.sin(Z*Math.PI*18+Ae*2.2)*4*We*(.45+ae*.55);N===0?v.moveTo(le+Z*Le,Re):v.lineTo(le+Z*Le,Re)}v.strokeStyle="rgba(216,180,254,0.55)",v.lineWidth=1,v.stroke();let ce=46+O/500*68+pe*12,ie=v.createRadialGradient(Ie,ye,2,Ie,ye,ce);ie.addColorStop(0,`rgba(244,114,182,${.32+X*.22+pe*.16})`),ie.addColorStop(.45,`rgba(168,85,247,${.16+X*.12})`),ie.addColorStop(1,"rgba(30,10,60,0)"),v.fillStyle=ie,v.beginPath(),v.arc(Ie,ye,ce,0,Math.PI*2),v.fill();for(let N=0;N<3;N++){let Z=(28+N*22+(Ae*16+N*17)%22+O*.08)*(.75+pe*.14);v.strokeStyle=`rgba(192,132,252,${.18-N*.04+pe*.08})`,v.lineWidth=1,v.setLineDash(N===1?[3,5]:[]),v.beginPath(),v.ellipse(Ie,ye,Z*(1+Ce*.35),Z*(.62+Ce*.18),0,0,Math.PI*2),v.stroke()}v.setLineDash([]);let me=Math.min(150,Math.max(34,Math.round(30+oe*2.4+X*28))),Y=(34+Ce*70)*(.65+O/520),re=(16+ue*100)*(.55+O/650),ft=(te+24)/48,bt=["#f472b6","#f0abfc","#c084fc","#a78bfa","#818cf8","#67e8f9"],wt=.38+X*.52+pe*.22;for(let N=0;N<me;N++){let Z=Ze(Math.sin(N*12.9898+4.1414)*43758.5453),We=Ze(Math.sin(N*78.233+1.2345)*24634.6345),Re=Ze(Math.sin(N*39.425+2.718)*12345.678),Ue=Ze(Math.sin(N*7.197+9.123)*54321.987),ze=We*Math.PI*2+Ae*(.14+oe*.004)*(N%2===0?1:-1)*(.7+ft*.8),U=Math.sqrt(Re)*.92,Q=Ie+Math.cos(ze)*U*re+(Z-.5)*ue*Le*.24,he=ye+Math.sin(ze)*U*Y+Math.sin(Ae*(.8+Ue)+N*1.7)*4,qe=1.1+O/500*4.6+Ue*1.6,je=Math.max(.1,Math.min(1,wt*(.45+.55*Math.abs(Math.sin(N*2.3+Ae*.9))))),St=bt[(N+Math.round(ft*2))%bt.length],xt=Math.max(le-8,Math.min(ge-De+8,Q)),qt=Math.max(18,Math.min(ne-12,he));v.globalAlpha=je,N%5===0&&(v.shadowColor=St,v.shadowBlur=9),v.fillStyle=St,N%3===0?(v.beginPath(),v.ellipse(xt,qt,qe*1.7,qe*.65,ze+Ae*.25,0,Math.PI*2),v.fill()):(v.beginPath(),v.arc(xt,qt,qe,0,Math.PI*2),v.fill()),v.shadowBlur=0}v.globalAlpha=1,v.save(),v.shadowColor="#f472b6",v.shadowBlur=16+pe*10,v.fillStyle="#fff0fb",v.beginPath(),v.arc(Ie,ye,4.2+pe*1.8,0,Math.PI*2),v.fill(),v.restore(),v.strokeStyle="rgba(244,114,182,0.45)",v.lineWidth=1,v.beginPath(),v.moveTo(Ie,22),v.lineTo(Ie,ne-10),v.stroke(),v.font='700 13px "JetBrains Mono", ui-monospace, monospace',v.textBaseline="top",v.textAlign="left",v.fillStyle="#f5d0fe",v.fillText("GRANULAR PARTICLE CLOUD",12,8),v.textAlign="right",v.fillStyle=pe>.2?"#f9a8d4":"rgba(216,180,254,0.7)",v.fillText(`${pe>.2?"\u25CF VOICE ACTIVE":"\u25CB READY"} \xB7 ${["WAVETABLE","GRANULAR","HYBRID"][T]||"HYBRID"}`,ge-12,8),v.font='700 11px "JetBrains Mono", ui-monospace, monospace',v.textBaseline="bottom",v.textAlign="left",v.fillStyle="rgba(233,213,255,0.78)",v.fillText(`GRAIN ${Math.round(O)} ms \xB7 DENSITY ${Math.round(oe)} /s`,12,ke-6),v.textAlign="right",v.fillStyle="rgba(240,171,252,0.85)",v.fillText(`PITCH ${te>=0?"+":""}${Math.round(te)} st \xB7 SPREAD ${Math.round(Ce*100)}%`,ge-12,ke-6)}de=requestAnimationFrame(Mt)};return de=requestAnimationFrame(Mt),o.disconnectGui=()=>{mt=!1,cancelAnimationFrame(de),a.removeEventListener("wam-automation",_t)},o}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{Ut as default};
