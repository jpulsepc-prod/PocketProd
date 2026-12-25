var $t=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,a,r){return new this(e,a).initialize(r)}constructor(e,a){this._groupId=e,this._audioContext=a,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let r=await(await fetch(e)).json();return Object.assign(this._descriptor,r),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},ct=$t,Nt=e=>{let a=globalThis;class r{static getStorageForCapacity(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let s=8+(t+1)*n.BYTES_PER_ELEMENT;return new SharedArrayBuffer(s)}constructor(t,n){if(!n.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=n,this._capacity=(t.byteLength-8)/n.BYTES_PER_ELEMENT,this.buf=t,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new n(this.buf,8,this._capacity)}get type(){return this._Type.name}push(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if((s+1)%this._storageCapacity()===n)return 0;let o=Math.min(this._availableWrite(n,s),t.length),c=Math.min(this._storageCapacity()-s,o),d=o-c;return this._copy(t,0,this.storage,s,c),this._copy(t,c,this.storage,0,d),Atomics.store(this.write_ptr,0,(s+o)%this._storageCapacity()),o}pop(t){let n=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);if(s===n)return 0;let o=!Number.isInteger(t),c=Math.min(this._availableRead(n,s),o?t.length:t);if(o){let d=Math.min(this._storageCapacity()-n,c),h=c-d;this._copy(this.storage,n,t,0,d),this._copy(this.storage,0,t,d,h)}return Atomics.store(this.read_ptr,0,(n+c)%this._storageCapacity()),c}get empty(){let t=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===t}get full(){let t=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==t}get capacity(){return this._capacity-1}get availableRead(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableRead(t,n)}get availableWrite(){let t=Atomics.load(this.read_ptr,0),n=Atomics.load(this.write_ptr,0);return this._availableWrite(t,n)}_availableRead(t,n){return n>t?n-t:n+this._storageCapacity()-t}_availableWrite(t,n){let s=t-n-1;return n>=t&&(s+=this._storageCapacity()),s}_storageCapacity(){return this._capacity}_copy(t,n,s,o,c){for(let d=0;d<c;d++)s[o+d]=t[n+d]}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=r)}return r},dt=Nt,Tt=e=>{let a=globalThis;class r{static DefaultArrayCapacity=2;static getStorageForEventCapacity(t,n,s,o=void 0){if(o===void 0?o=r.DefaultArrayCapacity:o=Math.max(o,r.DefaultArrayCapacity),!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let c=n*o;return t.getStorageForCapacity(c,s)}constructor(t,n,s,o,c=void 0){if(!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=s,this._arrayType=o,this._arrayElementSizeBytes=o.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=n,c===void 0?c=r.DefaultArrayCapacity:c=Math.max(c,r.DefaultArrayCapacity),this._arrayArray=new o(this._arrayLength),this._rb=new t(this._sab,o)}write(t){if(t.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let s=!0;return this._rb.push(t)!=this._arrayLength&&(s=!1),s}read(t,n){if(t.length!==this._arrayLength)return!1;let s=this._rb.availableRead;if(s<this._arrayLength)return!1;n&&s>this._arrayLength&&this._rb.pop(s-this._arrayLength);let o=!1;return this._rb.pop(t)===this._arrayLength&&(o=!0),o}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=r)}return r},Wt=Tt;var zt=e=>{let a=globalThis;class r{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=r.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=r.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=r.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=r.WamEventBaseBytes+4;static getStorageForEventCapacity(t,n,s=void 0){s===void 0?s=r.DefaultExtraBytesPerEvent:s=Math.max(s,r.DefaultExtraBytesPerEvent);let o=(Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+s)*n;return t.getStorageForCapacity(o,Uint8Array)}constructor(t,n,s,o=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((d,h)=>{let p=0;switch(d){case"wam-automation":p=r.WamAutomationEventBytes;break;case"wam-transport":p=r.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":p=r.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":p=r.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[d]=p,this._encodeEventType[d]=h,this._decodeEventType[h]=d}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(s),this._sab=n,o===void 0?o=r.DefaultExtraBytesPerEvent:o=Math.max(o,r.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(r.WamAutomationEventBytes,r.WamTransportEventBytes,r.WamMidiEventBytes,r.WamBinaryEventBytes)+o,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new t(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(t,n,s){let o=0;return this._eventBytesView.setUint32(o,t),o+=4,this._eventBytesView.setUint8(o,this._encodeEventType[n]),o+=1,this._eventBytesView.setFloat64(o,Number.isFinite(s)?s:-1),o+=8,o}_encode(t){let n=0,{type:s,time:o}=t;switch(t.type){case"wam-automation":{if(!(t.data.id in this._encodeParameterId))break;let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,h=this._encodeParameterId[d.id],{value:p,normalized:m}=d;this._eventBytesView.setUint16(n,h),n+=2,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setUint8(n,m?1:0),n+=1}break;case"wam-transport":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,{currentBar:h,currentBarStarted:p,tempo:m,timeSigNumerator:f,timeSigDenominator:y,playing:k}=d;this._eventBytesView.setUint32(n,h),n+=4,this._eventBytesView.setFloat64(n,p),n+=8,this._eventBytesView.setFloat64(n,m),n+=8,this._eventBytesView.setUint8(n,f),n+=1,this._eventBytesView.setUint8(n,y),n+=1,this._eventBytesView.setUint8(n,k?1:0),n+=1}break;case"wam-mpe":case"wam-midi":{let c=this._eventSizeBytes[s];n=this._writeHeader(c,s,o);let{data:d}=t,{bytes:h}=d,p=0;for(;p<3;)this._eventBytesView.setUint8(n,h[p]),n+=1,p++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let c=null;if(t.type==="wam-info"){let{data:f}=t;c=new TextEncoder().encode(f.instanceId)}else{let{data:f}=t;c=f.bytes}let d=c.length,h=this._eventSizeBytes[s];n=this._writeHeader(h+d,s,o),this._eventBytesView.setUint32(n,d),n+=4;let p=n+d;p>this._eventBytesAvailable&&console.error(`Event requires ${p} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,n,d).set(c),n+=d}break;default:break}return new Uint8Array(this._eventBytes,0,n)}_decode(){let t=0,n=this._decodeEventType[this._eventBytesView.getUint8(t)];t+=1;let s=this._eventBytesView.getFloat64(t);switch(s===-1&&(s=void 0),t+=8,n){case"wam-automation":{let o=this._eventBytesView.getUint16(t);t+=2;let c=this._eventBytesView.getFloat64(t);t+=8;let d=!!this._eventBytesView.getUint8(t);if(t+=1,!(o in this._decodeParameterId))break;let h=this._decodeParameterId[o];return{type:n,time:s,data:{id:h,value:c,normalized:d}}}case"wam-transport":{let o=this._eventBytesView.getUint32(t);t+=4;let c=this._eventBytesView.getFloat64(t);t+=8;let d=this._eventBytesView.getFloat64(t);t+=8;let h=this._eventBytesView.getUint8(t);t+=1;let p=this._eventBytesView.getUint8(t);t+=1;let m=this._eventBytesView.getUint8(t)==1;return t+=1,{type:n,time:s,data:{currentBar:o,currentBarStarted:c,tempo:d,timeSigNumerator:h,timeSigDenominator:p,playing:m}}}case"wam-mpe":case"wam-midi":{let o=[0,0,0],c=0;for(;c<3;)o[c]=this._eventBytesView.getUint8(t),t+=1,c++;return{type:n,time:s,data:{bytes:o}}}case"wam-osc":case"wam-sysex":case"wam-info":{let o=this._eventBytesView.getUint32(t);t+=4;let c=new Uint8Array(o);if(c.set(new Uint8Array(this._eventBytes,t,o)),t+=o,n==="wam-info"){let h={instanceId:new TextDecoder().decode(c)};return{type:n,time:s,data:h}}else return{type:n,time:s,data:{bytes:c}}}default:break}return!1}write(...t){let n=t.length,s=this._rb.availableWrite,o=0,c=0;for(;c<n;){let d=t[c],h=this._encode(d),p=h.byteLength,m=0;if(s>=p)p===0?o++:m=this._rb.push(h);else break;s-=m,c++}return c-o}read(){if(this._rb.empty)return[];let t=[],n=this._rb.availableRead,s=0;for(;n>0;){s=this._rb.pop(this._eventSizeArray),n-=s;let o=this._eventSizeView.getUint32(0),c=new Uint8Array(this._eventBytes,0,o-4);s=this._rb.pop(c),n-=s;let d=this._decode();d&&t.push(d)}return t}setParameterIds(t){this._encodeParameterId={},this._decodeParameterId={},t.forEach(n=>{let s=-1;n in this._parameterCodes?s=this._parameterCodes[n]:(s=this._generateParameterCode(),this._parameterCodes[n]=s),this._encodeParameterId[n]=s,this._decodeParameterId[s]=n})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=r)}return r},ut=zt,Gt=(e,a,...r)=>{let i=`(${a.toString()})(${r.map(n=>JSON.stringify(n)).join(", ")});`,t=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(t)},ue=Gt,Ht=e=>{let a=globalThis;class r{constructor(t){this.info=t,this._value=t.defaultValue}set value(t){this._value=t}get value(){return this._value}set normalizedValue(t){this.value=this.info.denormalize(t)}get normalizedValue(){return this.info.normalize(this.value)}}if(a.AudioWorkletProcessor){let i=a.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=r)}return r},Ut=Ht,qt=e=>{let a=globalThis,r=(c,d)=>d===0?c:c**1.5**-d,i=(c,d)=>d===0?c:c**1.5**d,t=(c,d,h,p=0)=>r(d===0&&h===1?c:(c-d)/(h-d)||0,p),n=(c,d,h,p=0)=>d===0&&h===1?i(c,p):i(c,p)*(h-d)+d,s=(c,d,h)=>c>=d&&c<=h;class o{constructor(d,h={}){let{type:p,label:m,defaultValue:f,minValue:y,maxValue:k,discreteStep:x,exponent:u,choices:b,units:l}=h;p===void 0&&(p="float"),m===void 0&&(m=""),f===void 0&&(f=0),b===void 0&&(b=[]),p==="boolean"||p==="choice"?(x=1,y=0,b.length?k=b.length-1:k=1):(y===void 0&&(y=0),k===void 0&&(k=1),x===void 0&&(x=0),u===void 0&&(u=0),l===void 0&&(l=""));let g=`Param config error | ${d}: `;if(y>=k)throw Error(g.concat("minValue must be less than maxValue"));if(!s(f,y,k))throw Error(g.concat("defaultValue out of range"));if(x%1||x<0)throw Error(g.concat("discreteStep must be a non-negative integer"));if(x>0&&(y%1||k%1||f%1))throw Error(g.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(p==="choice"&&!b.length)throw Error(g.concat("choice type parameter requires list of strings in choices"));this.id=d,this.label=m,this.type=p,this.defaultValue=f,this.minValue=y,this.maxValue=k,this.discreteStep=x,this.exponent=u,this.choices=b,this.units=l}normalize(d){return t(d,this.minValue,this.maxValue,this.exponent)}denormalize(d){return n(d,this.minValue,this.maxValue,this.exponent)}valueString(d){return this.choices?this.choices[d]:this.units!==""?`${d} ${this.units}`:`${d}`}}if(a.AudioWorkletProcessor){let c=a.webAudioModules.getModuleScope(e);c.WamParameterInfo||(c.WamParameterInfo=o)}return o},jt=qt,Kt=e=>{let a=globalThis,r=128,i="0_0";class t{static _tables;static _tableReferences;constructor(s,o,c=0){t._tables||(t._tables={nullTableKey:new Float32Array(0)},t._tableReferences={nullTableKey:[]}),this.info=s,this.values=new Float32Array(r),this._tableKey=i,this._table=t._tables[this._tableKey],this._skew=2;let{discreteStep:d}=s;this._discrete=!!d,this._N=this._discrete?0:o,this._n=0,this._startValue=s.defaultValue,this._endValue=s.defaultValue,this._currentValue=s.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(c),this.setStartValue(this._startValue)}_removeTableReference(s){if(s===i)return;let{id:o}=this.info,c=t._tableReferences[s];if(c){let d=c.indexOf(o);d!==-1&&c.splice(d,1),c.length===0&&(delete t._tables[s],delete t._tableReferences[s])}}setSkew(s){if(this._skew===s||this._discrete)return;if(s<-1||s>1)throw Error("skew must be in range [-1.0, 1.0]");let o=[this._N,s].join("_"),c=this._tableKey,{id:d}=this.info;if(o!==c){if(t._tables[o]){let h=t._tableReferences[o];h?h.push(d):t._tableReferences[o]=[d]}else{let h=Math.abs(s);h=Math.pow(3-h,h*(h+2));let p=h===1,m=this._N,f=new Float32Array(m+1);if(p)for(let y=0;y<=m;++y)f[y]=y/m;else for(let y=0;y<=m;++y)f[y]=(y/m)**h;t._tables[o]=f,t._tableReferences[o]=[d]}this._removeTableReference(c),this._skew=s,this._tableKey=o,this._table=t._tables[this._tableKey]}}setStartValue(s,o=!0){this._n=this._N,this._startValue=s,this._endValue=s,this._currentValue=s,this._deltaValue=0,this._inverted=!1,o?(this.values.fill(s),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(s){s!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=s,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(s,o){if(this.done)return;let c=o-s,d=0,h=this._N-this._n;if(this._discrete||!h)d=c;else{if(h<c&&(d=Math.min(c-h,r),o-=d),o>s)if(this._inverted)for(let p=s;p<o;++p){let m=1-this._table[this._N-++this._n];this.values[p]=this._startValue+m*this._deltaValue}else for(let p=s;p<o;++p){let m=this._table[++this._n];this.values[p]=this._startValue+m*this._deltaValue}d>0&&(s=o,o+=d)}d>0&&(this.values.fill(this._endValue,s,o),this._filled+=d),this._currentValue=this.values[o-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(s){return this._endValue===s&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(a.AudioWorkletProcessor){let n=a.webAudioModules.getModuleScope(e);n.WamParameterInterpolator||(n.WamParameterInterpolator=t)}return t},Yt=Kt,Qt=e=>{let a=globalThis,{AudioWorkletProcessor:r,webAudioModules:i}=a,t=a.webAudioModules.getModuleScope(e),{RingBuffer:n,WamEventRingBuffer:s,WamParameter:o,WamParameterInterpolator:c}=t;class d extends r{constructor(p){super();let{groupId:m,moduleId:f,instanceId:y,useSab:k}=p.processorOptions;if(!f)throw Error("must provide moduleId argument in processorOptions!");if(!y)throw Error("must provide instanceId argument in processorOptions!");this.groupId=m,this.moduleId=f,this.instanceId=y,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!k&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...p){let m=0;for(;m<p.length;)this._eventQueue.push({id:0,event:p[m]}),m++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...p){i.emitEvents(this,...p)}clearEvents(){this._eventQueue=[]}process(p,m,f){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let y=this._getProcessingSlices(),k=0;for(;k<y.length;){let{range:x,events:u}=y[k],[b,l]=x,g=0;for(;g<u.length;)this._processEvent(u[g]),g++;this._interpolateParameterValues(b,l),this._process(b,l,p,m,f),k++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(p=>{let m=this._parameterInfo[p];this._parameterState[p]=new o(this._parameterInfo[p]),this._parameterInterpolators[p]=new c(m,256)})}_configureSab(){let m=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(m),this._eventReader.setParameterIds(m)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:m}})}async _onMessage(p){if(p.data.request){let{id:m,request:f,content:y}=p.data,k={id:m,response:f},x=f.split("/"),u=x[0],b=x[1];if(k.content="error",u==="get")if(b==="parameterInfo"){let{parameterIds:l}=y;l.length||(l=Object.keys(this._parameterInfo));let g={},v=0;for(;v<l.length;){let M=l[v];g[M]=this._parameterInfo[M],v++}k.content=g}else if(b==="parameterValues"){let{normalized:l,parameterIds:g}=y;k.content=this._getParameterValues(l,g)}else b==="state"?k.content=this._getState():b==="compensationDelay"&&(k.content=this.getCompensationDelay());else if(u==="set"){if(b==="parameterValues"){let{parameterValues:l}=y;this._setParameterValues(l,!0),delete k.content}else if(b==="state"){let{state:l}=y;this._setState(l),delete k.content}}else if(u==="add"){if(b==="event"){let{event:l}=y;this._eventQueue.push({id:m,event:l}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(u==="remove"){if(b==="events"){let l=this._eventQueue.map(g=>g.id);this.clearEvents(),k.content=l}}else if(u==="connect"){if(b==="events"){let{wamInstanceId:l,output:g}=y;this._connectEvents(l,g),delete k.content}}else if(u==="disconnect"){if(b==="events"){let{wamInstanceId:l,output:g}=y;this._disconnectEvents(l,g),delete k.content}}else if(u==="initialize"){if(b==="processor")this._initialize(),this._initialized=!0,delete k.content;else if(b==="eventSab"){let{mainToAudioEventSab:l,audioToMainEventSab:g}=y;this._audioToMainEventSab=g,this._mainToAudioEventSab=l;let v=Object.keys(this._parameterInfo);this._eventWriter=new s(n,this._audioToMainEventSab,v),this._eventReader=new s(n,this._mainToAudioEventSab,v),this._eventSabReady=!0,delete k.content}}this.port.postMessage(k)}else p.data.destroy&&this.destroy()}_onTransport(p){console.error("_onTransport not implemented!")}_onMidi(p){console.error("_onMidi not implemented!")}_onSysex(p){console.error("_onMidi not implemented!")}_onMpe(p){console.error("_onMpe not implemented!")}_onOsc(p){console.error("_onOsc not implemented!")}_setState(p){p.parameterValues&&this._setParameterValues(p.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(p,m){let f={};(!m||!m.length)&&(m=Object.keys(this._parameterState));let y=0;for(;y<m.length;){let k=m[y],x=this._parameterState[k];f[k]={id:k,value:p?x.normalizedValue:x.value,normalized:p},y++}return f}_setParameterValues(p,m){let f=Object.keys(p),y=0;for(;y<f.length;)this._setParameterValue(p[f[y]],m),y++}_setParameterValue(p,m){let{id:f,value:y,normalized:k}=p,x=this._parameterState[f];if(!x)return;k?x.normalizedValue=y:x.value=y;let u=this._parameterInterpolators[f];m?u.setEndValue(x.value):u.setStartValue(x.value)}_interpolateParameterValues(p,m){let f=Object.keys(this._parameterInterpolators),y=0;for(;y<f.length;)this._parameterInterpolators[f[y]].process(p,m),y++}_connectEvents(p,m){i.connectEvents(this.groupId,this.instanceId,p,m)}_disconnectEvents(p,m){if(typeof p>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,p,m)}_getProcessingSlices(){let p="add/event",{currentTime:m,sampleRate:f}=a,y={};this._eventQueueRequiresSort&&(this._eventQueue.sort((l,g)=>l.event.time-g.event.time),this._eventQueueRequiresSort=!1);let k=0;for(;k<this._eventQueue.length;){let{id:l,event:g}=this._eventQueue[k],v=g.time-m,M=v>0?Math.round(v*f):0;if(M<this._samplesPerQuantum)y[M]?y[M].push(g):y[M]=[g],l?this.port.postMessage({id:l,response:p}):this._eventSabReady?this._eventWriter.write(g):this.port.postMessage({event:g}),this._eventQueue.shift(),k=-1;else break;k++}let x=[],u=Object.keys(y);u[0]!=="0"&&(u.unshift("0"),y[0]=[]);let b=u.length-1;for(k=0;k<u.length;){let l=u[k],g=parseInt(l),v=k<b?parseInt(u[k+1]):this._samplesPerQuantum;x.push({range:[g,v],events:y[l]}),k++}return x}_processEvent(p){switch(p.type){case"wam-automation":this._setParameterValue(p.data,!0);break;case"wam-transport":this._onTransport(p.data);break;case"wam-midi":this._onMidi(p.data);break;case"wam-sysex":this._onSysex(p.data);break;case"wam-mpe":this._onMpe(p.data);break;case"wam-osc":this._onOsc(p.data);break;default:break}}_process(p,m,f,y,k){console.error("_process not implemented!")}}return a.AudioWorkletProcessor&&(t.WamProcessor||(t.WamProcessor=d)),d},Jt=Qt,We=dt(),ze=ut(),gt=class extends AudioWorkletNode{static async addModules(e,a){let{audioWorklet:r}=e;await ue(r,dt,a),await ue(r,ut,a),await ue(r,Wt,a),await ue(r,Ut,a),await ue(r,jt,a),await ue(r,Yt,a),await ue(r,Jt,a)}constructor(e,a){let{audioContext:r,groupId:i,moduleId:t,instanceId:n}=e;a.processorOptions={groupId:i,moduleId:t,instanceId:n,...a.processorOptions},super(r,t,a),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let a="get/parameterInfo",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterIds:e}})})}async getParameterValues(e,...a){let r="get/parameterValues",i=this._generateMessageId();return new Promise(t=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{normalized:e,parameterIds:a}})})}async setParameterValues(e){let a="set/parameterValues",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{parameterValues:e}})})}async getState(){let e="get/state",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}async setState(e){let a="set/state",r=this._generateMessageId();return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:a,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}addEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.addEventListener(e,a,r)}removeEventListener(e,a,r){this._supportedEventTypes.has(e)&&super.removeEventListener(e,a,r)}scheduleEvents(...e){let a=0,r=e.length;for(this._eventSabReady&&(a=this._eventWriter.write(...e));a<r;){let i=e[a],t="add/event",n=this._generateMessageId(),s=!1;new Promise((o,c)=>{this._pendingResponses[n]=o,this._pendingEvents[n]=()=>{s||c()},this.port.postMessage({id:n,request:t,content:{event:i}})}).then(o=>{s=!0,delete this._pendingEvents[n],this._onEvent(i)}).catch(o=>{delete this._pendingResponses[n]}),a++}}async clearEvents(){let e="remove/events",a=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[a]=i,this.port.postMessage({id:a,request:e})}).then(i=>{i.forEach(t=>{this._pendingEvents[t](),delete this._pendingEvents[t]})})}connectEvents(e,a){let r="connect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}disconnectEvents(e,a){let r="disconnect/events",i=this._generateMessageId();new Promise((t,n)=>{this._pendingResponses[i]=t,this.port.postMessage({id:i,request:r,content:{wamInstanceId:e,output:a}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",a=this._generateMessageId();return new Promise(r=>{this._pendingResponses[a]=r,this.port.postMessage({id:a,request:e})})}_onMessage(e){let{data:a}=e,{response:r,event:i,eventSab:t}=a;if(r){let{id:n,content:s}=a,o=this._pendingResponses[n];o&&(delete this._pendingResponses[n],o(s))}else if(t){this._useSab=!0;let{eventCapacity:n,parameterIds:s}=t;if(this._eventSabReady){this._eventWriter.setParameterIds(s),this._eventReader.setParameterIds(s);return}this._mainToAudioEventSab=ze.getStorageForEventCapacity(We,n),this._audioToMainEventSab=ze.getStorageForEventCapacity(We,n),this._eventWriter=new ze(We,this._mainToAudioEventSab,s),this._eventReader=new ze(We,this._audioToMainEventSab,s);let o="initialize/eventSab",c=this._generateMessageId();new Promise((d,h)=>{this._pendingResponses[c]=d,this.port.postMessage({id:c,request:o,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(d=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(p=>{this._onEvent(p)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:a}=e;this.dispatchEvent(new CustomEvent(a,{bubbles:!0,detail:e}))}};var X=e=>Math.max(0,Math.min(1,e)),re=(e,a,r)=>e<a?a:e>r?r:e;function he(e,a){if(typeof document>"u")return null;let r=document.getElementById(e);return r||(r=document.createElement("style"),r.id=e,r.textContent=a,(document.head||document.documentElement).appendChild(r)),r}function be(e,a){if(!Number.isFinite(a))return 0;let r=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,t=Number.isFinite(e.maxValue)?Number(e.maxValue):1,n=o=>r===0?o:Math.pow(o,Math.pow(1.5,-r));if(i===0&&t===1)return X(n(a));let s=(a-i)/(t-i||1);return X(n(Number.isFinite(s)?s:0))}function Ge(e,a){let r=X(a),i=Number.isFinite(e.exponent)?Number(e.exponent):0,t=Number.isFinite(e.minValue)?Number(e.minValue):0,n=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=h=>i===0?h:Math.pow(h,Math.pow(1.5,i)),o=t===0&&n===1?s(r):s(r)*(n-t)+t,c=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,d=o;return c>0&&(d=t+Math.round((o-t)/c)*c),re(d,t,n)}function mt(e,a){if(typeof e.format=="function")return e.format(a);if(e.type==="boolean")return a>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let c=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(a-c)]??String(Math.round(a))}let r=Number.isFinite(e.minValue)?Number(e.minValue):0,t=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-r,n=Math.abs(a),s=2;t>=500?s=0:t>=20||n>=100?s=1:t>=1?s=2:s=3;let o=a.toFixed(s);return o.includes(".")&&(o=o.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${o} ${e.units}`:o}function _t(e,a,r){!e||typeof e.setParameterValues!="function"||!a||Promise.resolve(e.setParameterValues({[a]:{id:a,value:r,normalized:!1}})).catch(()=>{})}function Ke(e){let a=document.createElement("span");return a.textContent=e,a}var Oe=`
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
`,bt={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},Se="#FF8800",Mt="#FFB259",qe="#4ADE80";function Ee(e,a,r,i){let t=(i-90)*Math.PI/180;return{x:e+Math.cos(t)*r,y:a+Math.sin(t)*r}}function At(e,a,r,i,t){let n=Ee(e,a,r,i),s=Ee(e,a,r,t),o=Math.abs(t-i)>180?1:0;return`M ${n.x.toFixed(2)} ${n.y.toFixed(2)} A ${r} ${r} 0 ${o} 1 ${s.x.toFixed(2)} ${s.y.toFixed(2)}`}function Xt(e,a,r,i,t=0){let n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 100 100"),n.setAttribute("class","pp-wgk-knob-svg"),n.setAttribute("aria-hidden","true");let s=bt[e]||bt.obsidian,o=-135+X(t)*270,c=Ee(50,50,39.6,o),d=Ee(50,50,45.2,o),h=[];for(let p=0;p<=12;p++){let m=-135+270*p/12,f=p%2===0,y=Ee(50,50,f?45.5:46.2,m),k=Ee(50,50,f?49:48.2,m);h.push(`<line x1="${y.x.toFixed(2)}" y1="${y.y.toFixed(2)}" x2="${k.x.toFixed(2)}" y2="${k.y.toFixed(2)}" stroke="rgba(210,218,224,${f?.7:.36})" stroke-width="${f?1.5:1}" stroke-linecap="round"/>`)}return n.innerHTML=`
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
        <stop offset="0%" stop-color="${Se}"/>
        <stop offset="62%" stop-color="${Mt}"/>
        <stop offset="100%" stop-color="${qe}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${h.join("")}</g>
    <path d="${At(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${c.x.toFixed(2)}" y1="${c.y.toFixed(2)}" x2="${d.x.toFixed(2)}" y2="${d.y.toFixed(2)}" stroke="${qe}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${qe}"/>
    </g>
  `,n}var Zt="riffbox-studio",ea=3,Ye="kv",He=null;function Et(){return He||(He=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let a=!1,r=i=>{a||(a=!0,e(i))};try{let i=indexedDB.open(Zt,ea);i.onupgradeneeded=()=>{let t=i.result;t.objectStoreNames.contains("kv")||t.createObjectStore("kv"),t.objectStoreNames.contains("covers")||t.createObjectStore("covers"),t.objectStoreNames.contains("audioBlobs")||t.createObjectStore("audioBlobs"),t.objectStoreNames.contains("downloadedWams")||t.createObjectStore("downloadedWams")},i.onsuccess=()=>r(i.result),i.onerror=()=>r(null),i.onblocked=()=>r(null),window.setTimeout(()=>r(null),3e3)}catch{r(null)}}),He)}function nt(e){return`pluginUserPresets:${e}`}function St(e){let a={};if(!e||typeof e!="object"||Array.isArray(e))return a;for(let[r,i]of Object.entries(e)){let t=Number(i);r&&Number.isFinite(t)&&(a[r]=t)}return a}function Ot(e){if(!Array.isArray(e))return[];let a=[],r=new Set;for(let i=0;i<e.length;i++){let t=e[i];if(!t||typeof t!="object")continue;let n=t,s=typeof n.name=="string"?n.name.trim().slice(0,32):"";if(!s)continue;let o=typeof n.id=="string"&&n.id?n.id:`p${i}`,c=o,d=1;for(;r.has(c);)d+=1,c=`${o}-${d}`;r.add(c);let h=Number.isFinite(Number(n.createdAt))?Number(n.createdAt):Date.now();a.push({id:c,name:s,createdAt:h,values:St(n.values)})}return a}function Pt(e){return`riffbox:${nt(e)}`}function Ze(e){try{let a=window.localStorage.getItem(Pt(e));return a?Ot(JSON.parse(a)):[]}catch{return[]}}function Ue(e,a){try{return window.localStorage.setItem(Pt(e),JSON.stringify(a)),!0}catch{return!1}}async function ta(e){let a=await Et();return a?new Promise(r=>{try{let i=a.transaction(Ye,"readonly").objectStore(Ye).get(nt(e));i.onsuccess=()=>r(Ot(i.result)),i.onerror=()=>r(Ze(e))}catch{r(Ze(e))}}):Ze(e)}async function aa(e,a){let r=await Et();return r?new Promise(i=>{try{let t=r.transaction(Ye,"readwrite");t.objectStore(Ye).put(JSON.parse(JSON.stringify(a)),nt(e)),t.oncomplete=()=>i(!0),t.onerror=()=>i(Ue(e,a)),t.onabort=()=>i(Ue(e,a))}catch{i(Ue(e,a))}}):Ue(e,a)}var ht=new WeakMap,Ve=null,ft=0;function ra(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let a=Ve;return a&&!a.node?(a.node=e,ht.set(e,a),Ve=null,a):ht.get(e)??null}function Ct(e,a){if(!e)return;let r=ra(e);r&&r.addControl(a)}function na(e){let a=[],r=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let t=i.name.trim().slice(0,40)||"Preset",n=t.toLowerCase();r.has(n)||(r.add(n),a.push({name:t,values:St(i.values)}))}return!r.has("init")&&!r.has("default")&&a.unshift({name:"Init",values:{}}),a}function sa(e,a,r){let i=(r.presetId||r.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let t=na(r.presets),n=[],s=[],o="__custom",c=!1,d=!1,h="",p=document.createElement("div");p.className="pp-wgk-presetbar",p.setAttribute("role","group"),p.setAttribute("aria-label","Plugin presets");let m=document.createElement("button");m.type="button",m.className="pp-wgk-preset-arrow pp-wgk-preset-prev",m.textContent="\u25C0",m.title="Previous preset",m.setAttribute("aria-label","Previous preset");let f=document.createElement("button");f.type="button",f.className="pp-wgk-preset-arrow pp-wgk-preset-next",f.textContent="\u25B6",f.title="Next preset",f.setAttribute("aria-label","Next preset");let y=document.createElement("span");y.className="pp-wgk-preset-pick";let k=document.createElement("select");k.className="pp-wgk-preset-select",k.setAttribute("aria-label","Preset"),k.title="Choose a factory or user preset",y.appendChild(k);let x=document.createElement("button");x.type="button",x.className="pp-wgk-preset-save",x.textContent="+ Save",x.title="Save the current knob positions as a custom preset",x.setAttribute("aria-label","Save current settings as a custom preset"),p.append(m,y,f,x);let u=document.createElement("form");u.className="pp-wgk-preset-form",u.hidden=!0;let b=document.createElement("input");b.type="text",b.className="pp-wgk-preset-input",b.maxLength=32,b.placeholder="Preset name",b.setAttribute("aria-label","New preset name"),b.autocomplete="off",b.spellcheck=!1;let l=document.createElement("button");l.type="submit",l.className="pp-wgk-preset-confirm",l.textContent="Save";let g=document.createElement("button");g.type="button",g.className="pp-wgk-preset-cancel",g.textContent="Cancel",u.append(b,l,g),a.append(p,u);let v=()=>[...t.map((A,E)=>({key:`f:${E}`,kind:"factory",name:A.name,values:A.values})),...n.map(A=>({key:`u:${A.id}`,kind:"user",name:A.name,values:A.values}))],M=()=>{let A=new Set,E=[];for(let L of s)A.has(L.paramId)||(A.add(L.paramId),E.push(L));return E},R=()=>{let A={};for(let E of M()){let L=E.getValue();Number.isFinite(L)&&(A[E.paramId]=L)}return A},F=(A,E)=>Object.prototype.hasOwnProperty.call(A,E.paramId)&&Number.isFinite(A[E.paramId])?A[E.paramId]:E.defaultValue,N=A=>{let E=M();if(E.length===0)return!1;for(let L of E){let W=L.getValue(),P=F(A.values,L);if(!Number.isFinite(W)||Math.abs(W-P)>Math.max(1e-4,Math.abs(P)*5e-4))return!1}return!0},S=()=>{let A=JSON.stringify([t.map(E=>E.name),n.map(E=>[E.id,E.name])]);if(A!==h){h=A,k.innerHTML="";let E=document.createElement("option");E.value="__custom",E.textContent="Custom",E.disabled=!0,k.appendChild(E);let L=document.createElement("optgroup");L.label="Factory Presets",t.forEach((P,K)=>{let ee=document.createElement("option");ee.value=`f:${K}`,ee.textContent=P.name,L.appendChild(ee)}),k.appendChild(L);let W=document.createElement("optgroup");if(W.label="User Saved Presets",n.length===0){let P=document.createElement("option");P.value="__none",P.textContent="No saved presets yet",P.disabled=!0,W.appendChild(P)}else n.forEach(P=>{let K=document.createElement("option");K.value=`u:${P.id}`,K.textContent=P.name,W.appendChild(K)});k.appendChild(W)}k.value=o,k.value!==o&&(k.value="__custom")},J=()=>{if(d||c)return;let E=v().find(L=>N(L));o=E?E.key:"__custom",S()},O=(A,E,L)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:A,presetKind:E,values:{...L}}}))}catch{}},B=A=>{d=!0;try{let E=new Map;for(let L of M())E.set(L.paramId,F(A.values,L));for(let L of s){let W=E.get(L.paramId);if(W!==void 0)try{L.apply(W)}catch{}}}finally{d=!1}o=A.key,S(),O(A.name,A.kind,R())},G=A=>{let E=v();if(E.length===0)return;let L=E.findIndex(K=>K.key===o),W=L<0?A>0?0:E.length-1:(L+A+E.length)%E.length;B(E[W]);let P=k.value;k.value=P};m.addEventListener("click",()=>G(-1)),f.addEventListener("click",()=>G(1)),k.addEventListener("change",()=>{let A=v().find(E=>E.key===k.value);A?B(A):S()});let j="",se=()=>{let A=v().find(L=>L.key===o),E=`My Preset ${n.length+1}`;A&&A.name.toLowerCase()!=="init"&&(E=`${A.name} Custom`),n.some(L=>L.name.toLowerCase()===E.toLowerCase())&&(E=`My Preset ${n.length+1}`),j=E,b.value=E,u.hidden=!1,window.setTimeout(()=>{try{b.focus({preventScroll:!0}),b.select()}catch{}},0)},pe=()=>{u.hidden=!0},ie=(A,E)=>{x.textContent=A,x.dataset.state=E?"saved":"error",window.setTimeout(()=>{c||(x.textContent="+ Save",delete x.dataset.state)},1300)},le=async()=>{let A=b.value.trim().slice(0,32)||j||`My Preset ${n.length+1}`,E=R(),L=n.find(K=>K.name.toLowerCase()===A.toLowerCase()),W="";if(L)L.values=E,L.createdAt=Date.now(),W=`u:${L.id}`;else{ft+=1;let K=`p${Date.now().toString(36)}${ft.toString(36)}`;n.push({id:K,name:A,values:E,createdAt:Date.now()}),W=`u:${K}`}let P=await aa(i,n);c||(pe(),o=W,S(),ie(P?"Saved":"Save failed",P),O(A,"user",E))};x.addEventListener("click",()=>{if(!u.hidden){pe();return}se()}),g.addEventListener("click",()=>{pe();try{x.focus({preventScroll:!0})}catch{}}),b.addEventListener("keydown",A=>{A.key==="Escape"&&(A.preventDefault(),pe())}),u.addEventListener("submit",A=>{A.preventDefault(),le()});let ce=()=>{window.setTimeout(J,0)};e.addEventListener("pointerup",ce),e.addEventListener("keyup",ce),e.addEventListener("wheel",()=>window.setTimeout(J,30),{passive:!0});let fe={node:null,element:p,addControl:A=>{s.push(A)}};return Ve=fe,S(),(async()=>{let A=await ta(i);if(c)return;n=A;let E=v();o.startsWith("u:")&&!E.some(L=>L.key===o)&&(o="__custom"),S(),J()})(),{element:p,destroy:()=>{c=!0,Ve===fe&&(Ve=null),e.removeEventListener("pointerup",ce),e.removeEventListener("keyup",ce)}}}function Lt(e){he("pp-wgk-base",Oe);let a=document.createElement("div");if(a.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&a.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let h of["tl","tr","bl","br"]){let p=document.createElement("span");p.className=`pp-wgk-screw pp-wgk-screw--${h}`,a.appendChild(p)}let r=document.createElement("div");r.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let h=document.createElement("span");h.className="pp-wgk-kicker",h.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(h)}let t=document.createElement("span");t.className="pp-wgk-title";let n=document.createElement("span");n.className="pp-wgk-title-dot";let s=document.createElement("span");if(s.textContent=e.title,s.style.minWidth="0",s.style.overflow="hidden",s.style.textOverflow="ellipsis",t.append(n,s),i.appendChild(t),r.appendChild(i),e.subtitle){let h=Ke(e.subtitle);h.className="pp-wgk-subtitle",r.appendChild(h)}let o=sa(a,r,e);a.appendChild(r);let c=null;e.tagline&&(c=document.createElement("div"),c.className="pp-wgk-tagline",c.textContent=e.tagline,a.appendChild(c));let d=document.createElement("div");return d.className="pp-wgk-body",a.appendChild(d),{root:a,body:d,header:r,titleEl:t,taglineEl:c,presetBar:o.element}}function ge(e=2,a={}){he("pp-wgk-base",Oe);let r=document.createElement("div");return r.className="pp-wgk-grid",r.style.setProperty("--wgk-cols",String(e)),a.gap&&r.style.setProperty("--wgk-gap",a.gap),a.narrowCols&&(r.dataset.narrow="true",r.style.setProperty("--wgk-narrow",String(a.narrowCols))),r}function Pe(e){he("pp-wgk-base",Oe);let a=document.createElement("div");return a.className="pp-wgk-section",a.textContent=e,a}function Qe(e=""){he("pp-wgk-base",Oe);let a=document.createElement("div");return a.className=`pp-wgk-panel${e?` ${e}`:""}`,a}var et=0;function ia(e,a,r){e.dataset.paramId=a,e.addEventListener("pp-wgk-host-set",i=>{let t=i.detail?.value;typeof t=="number"&&Number.isFinite(t)&&r(t)})}function oa(e,a,r){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:a,value:r}}))}catch{}}function Rt(e,a,r,i={}){he("pp-wgk-base",Oe),et+=1;let t={...a||{},id:a&&typeof a.id=="string"&&a.id||`param-${et}`,minValue:Number.isFinite(a?.minValue)?a?.minValue:0,maxValue:Number.isFinite(a?.maxValue)?a?.maxValue:1,defaultValue:Number.isFinite(a?.defaultValue)?a?.defaultValue:0};i.label&&(t.label=i.label),i.format&&(t.format=i.format);let n=i.accent||Se,s=i.size||70,o=i.cap||"obsidian",c=i.pointerColor||(o==="aluminum"||o==="cream"?"#1b2028":Mt),d=t.label||t.id,h=document.createElement("div");if(h.className="pp-wgk-knob",h.style.setProperty("--wgk-knob-size",`${s}px`),h.style.setProperty("--wgk-accent",n),i.showLabel!==!1){let O=Ke(d.toUpperCase());O.className="pp-wgk-knob-label",O.title=d,h.appendChild(O)}let p=document.createElement("div");p.className="pp-wgk-knob-stage",p.tabIndex=0,p.setAttribute("role","slider"),p.setAttribute("aria-label",d);let m=be(t,Number.isFinite(Number(t.defaultValue))?Number(t.defaultValue):0),f=Xt(o,n,c,et,m);p.appendChild(f),h.appendChild(p);let y=null;i.showValue!==!1&&(y=Ke(""),y.className="pp-wgk-knob-value",h.appendChild(y));let k=f.querySelector(".pp-wgk-knob-arc"),x=f.querySelector(".pp-wgk-knob-arc-glow"),u=f.querySelector(".pp-wgk-knob-pointer"),b=document.createElement("span");b.className="pp-wgk-knob-aura",b.setAttribute("aria-hidden","true"),p.insertBefore(b,f),e&&ma(e,h,p,x,k,n);let l=Number(t.minValue),g=Number(t.maxValue),v=Number(t.defaultValue),M=Ge(t,be(t,Number.isFinite(r)?r:v)),R=()=>{let O=be(t,M),B=-135+O*270;if(k&&x)if(O>.004){let G=At(50,50,41.5,-135,B);k.setAttribute("d",G),x.setAttribute("d",G),k.style.opacity="1",x.style.opacity="0.7"}else k.setAttribute("d",""),x.setAttribute("d","");u&&u.setAttribute("transform",`rotate(${B.toFixed(2)} 50 50)`),y&&(y.textContent=mt(t,M)),p.setAttribute("aria-valuemin",String(l)),p.setAttribute("aria-valuemax",String(g)),p.setAttribute("aria-valuenow",String(M)),p.setAttribute("aria-valuetext",mt(t,M))},F=(O,B=!1)=>{if(!Number.isFinite(O))return;let G=Ge(t,be(t,O));if(!B&&Math.abs(G-M)<1e-12){R();return}M=G,R(),B&&(i.onInput?i.onInput(M):_t(e,t.id,M),oa(h,t.id,M))},N=(O,B=!1)=>F(Ge(t,X(O)),B),S=null;p.addEventListener("pointerdown",O=>{if(!(O.button!==void 0&&O.button!==0)){S={pointerId:O.pointerId,startY:O.clientY,startNorm:be(t,M)};try{p.setPointerCapture(O.pointerId)}catch{}p.style.cursor="grabbing",p.focus({preventScroll:!0}),O.preventDefault()}}),p.addEventListener("pointermove",O=>{if(!S||S.pointerId!==O.pointerId)return;let B=O.shiftKey?480:150;N(S.startNorm+(S.startY-O.clientY)/B,!0)});let J=O=>{!S||O&&S.pointerId!==O.pointerId||(S=null,p.style.cursor="ns-resize")};return p.addEventListener("pointerup",J),p.addEventListener("pointercancel",J),p.addEventListener("lostpointercapture",J),p.addEventListener("wheel",O=>{O.preventDefault();let B=be(t,M),G=(O.deltaY<0?1:-1)*(O.shiftKey?.008:.025);N(B+G,!0)},{passive:!1}),p.addEventListener("dblclick",()=>F(v,!0)),p.addEventListener("keydown",O=>{let B=be(t,M);if(O.key==="ArrowUp"||O.key==="ArrowRight")B+=O.shiftKey?.1:.02;else if(O.key==="ArrowDown"||O.key==="ArrowLeft")B-=O.shiftKey?.1:.02;else if(O.key==="PageUp")B+=.1;else if(O.key==="PageDown")B-=.1;else if(O.key==="Home")B=0;else if(O.key==="End")B=1;else return;O.preventDefault(),N(B,!0)}),e&&Ct(e,{paramId:t.id,getValue:()=>M,apply:O=>F(O,!0),defaultValue:v}),ia(h,t.id,O=>F(O,!1)),R(),{el:h,info:t,getValue:()=>M,setValue:F,setFromCode:O=>{Number.isFinite(O)&&(M=Ge(t,be(t,O)),R())}}}function st(e,a,r={}){he("pp-wgk-base",Oe);let i=r.accent||Se,t=document.createElement("div");t.className=`pp-wgk-btns pp-wgk-btns--${r.variant||"segment"}`,t.style.setProperty("--wgk-accent",i);let n=Math.max(1,r.columns||e.length||1);t.style.setProperty("--wgk-btn-cols",String(n)),r.ariaLabel&&t.setAttribute("role","group"),r.ariaLabel&&t.setAttribute("aria-label",r.ariaLabel);let s=[],o=re(Math.round(a),0,Math.max(0,e.length-1)),c=re(Math.round(r.defaultIndex??a),0,Math.max(0,e.length-1)),d=()=>{s.forEach((p,m)=>{let f=m===o;p.setAttribute("aria-pressed",String(f)),p.style.borderColor=f?i:"",p.style.background=f?r.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",p.style.color=f?r.variant==="push"?"":"#ffffff":"",p.style.boxShadow=f&&r.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((p,m)=>{let f=document.createElement("button");f.type="button",f.className="pp-wgk-btn",f.title=p,f.setAttribute("aria-label",p);let y=Ke(p);y.style.display="block",y.style.overflow="hidden",y.style.textOverflow="ellipsis",y.style.whiteSpace="nowrap",f.appendChild(y),f.addEventListener("click",()=>{o!==m&&(o=m,d(),r.onChange&&r.onChange(o))}),s.push(f),t.appendChild(f)});let h=(p,m=!1)=>{let f=re(Math.round(p),0,Math.max(0,e.length-1));if(f===o){d();return}o=f,d(),m&&r.onChange&&r.onChange(o)};if(r.node&&r.paramId){let p=r.paramId;Ct(r.node,{paramId:p,getValue:()=>o,apply:m=>{let f=re(Math.round(m),0,Math.max(0,e.length-1));h(f,!0),_t(r.node,p,f)},defaultValue:c})}return d(),{el:t,getIndex:()=>o,setIndex:h}}var xe=32,ne=64,wt=new WeakMap;function pa(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function xt(e,a=0,r=1){let i=Number(e);return Number.isFinite(i)?re(i,a,r):a}function vt(e){let a={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(xe),wave:new Float32Array(ne),active:!1,analyser:null,time:0};return{node:e,state:a,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function la(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let a=e.node,r=null;try{if(a&&typeof a.getAnalyser=="function"){let i=a.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(r=i)}}catch{}if(!r)try{let i=a&&a.context;if(i&&typeof i.createAnalyser=="function"&&typeof a.connect=="function"){let t=i.createAnalyser();t.fftSize=512,t.smoothingTimeConstant=.78,t.minDecibels=-92,t.maxDecibels=-8,a.connect(t),r=t}}catch{r=null}if(r){e.analyser=r;try{e.freq=new Uint8Array(r.frequencyBinCount),e.timeBytes=new Uint8Array(r.fftSize),e.timeFloat=new Float32Array(r.fftSize)}catch{e.analyser=null}}}function ca(e,a){if(a-e.meterAt<30)return;e.meterAt=a;let r=e.node,i=null;try{r&&typeof r.getMeterState=="function"&&(i=r.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let t=0,n=0,s=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let c of s){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(t=Math.max(t,Math.min(1.5,d)))}let o=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let c of o){let d=Number(i[c]);Number.isFinite(d)&&d>=0&&(n=Math.max(n,Math.min(1.5,d)))}n===0&&t>0&&(n=Math.min(1,t*.85)),e.meterLevel=xt(t),e.meterPeak=xt(n)}function da(e,a){let r=e.state;if(e.lastSample>0&&a-e.lastSample<5)return r;let i=e.lastSample>0?re((a-e.lastSample)/1e3,.004,.05):.016;e.lastSample=a,la(e),ca(e,a);let t=0,n=0,s=0,o=0,c=0,d=e.analyser;if(d)try{if(e.timeFloat){d.getFloatTimeDomainData(e.timeFloat);let u=e.timeFloat,b=0,l=0;for(let v=0;v<u.length;v++){let M=u[v];b+=M*M;let R=M<0?-M:M;R>l&&(l=R)}t=Math.sqrt(b/Math.max(1,u.length)),n=l;let g=Math.max(1,Math.floor(u.length/ne));for(let v=0;v<ne;v++)r.wave[v]=re(u[Math.min(u.length-1,v*g)]||0,-1,1)}else if(e.timeBytes){d.getByteTimeDomainData(e.timeBytes);let u=e.timeBytes,b=0,l=0;for(let v=0;v<u.length;v++){let M=(u[v]-128)/128;b+=M*M;let R=M<0?-M:M;R>l&&(l=R)}t=Math.sqrt(b/Math.max(1,u.length)),n=l;let g=Math.max(1,Math.floor(u.length/ne));for(let v=0;v<ne;v++)r.wave[v]=re(((u[Math.min(u.length-1,v*g)]||128)-128)/128,-1,1)}if(e.freq){d.getByteFrequencyData(e.freq);let u=e.freq.length,b=Math.max(2,Math.floor(u*.06)),l=Math.max(b+1,Math.floor(u*.28)),g=Math.max(l+1,Math.floor(u*.82)),v=(M,R)=>{let F=0,N=Math.min(u,R);for(let S=M;S<N;S++)F+=e.freq[S];return N>M?F/(N-M)/255:0};s=v(1,b),o=v(b,l),c=v(l,g);for(let M=0;M<xe;M++){let R=M/xe,F=(M+1)/xe,N=Math.max(1,Math.floor(1+Math.pow(R,1.8)*(u-2))),S=Math.max(N+1,Math.floor(1+Math.pow(F,1.8)*(u-2))),J=0;for(let O=N;O<Math.min(u,S);O++)J=Math.max(J,e.freq[O]);r.spectrum[M]=Math.pow(J/255,.82)}}}catch{}let h=X(Math.max(t*2.8,e.meterLevel));n=X(Math.max(n*1.35,e.meterPeak,h*.82));let p=h>.014||n>.03;if(!d)for(let u=0;u<xe;u++){let b=p?n*Math.pow(1-u/xe,.8)*(.55+.45*Math.sin(a*.004+u*.7)):0;r.spectrum[u]+=(Math.max(0,b)-r.spectrum[u])*.25}let m=re(i*28,.05,.7),f=re(i*6.5,.02,.25);r.level+=(h-r.level)*(h>r.level?m:f),r.rms=t,r.peak=Math.max(n,r.peak*Math.exp(-i*5.2)),r.bass+=(X(s*1.25)-r.bass)*(s>r.bass?.45:.16),r.mid+=(X(o*1.2)-r.mid)*(o>r.mid?.45:.16),r.high+=(X(c*1.35)-r.high)*(c>r.high?.45:.16),r.active=p,r.time=a/1e3,e.slowLevel+=(h-e.slowLevel)*(h>e.slowLevel?.12:.045);let y=Math.max(0,n-e.prevPeak);e.prevPeak+=(n-e.prevPeak)*(n>e.prevPeak?.5:.06);let k=X(Math.max(y*2.2,(n-e.slowLevel*.55)*1.15));r.transient=k,k>.22&&a-e.lastKick>90&&(e.lastKick=a,e.kick=Math.max(e.kick,Math.min(1,k*1.15)),e.springVel+=k*6.5),e.kick*=Math.exp(-i*4.8);let x=p?r.level*.55+r.peak*.65:0;return e.springVel+=(x-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),r.spring=e.spring,r.kick=X(Math.max(e.kick,e.spring*.55)),r}function ua(e){if(!e||typeof e!="object"&&typeof e!="function"){let r=vt(e);return r.triedAnalyser=!0,r}let a=wt.get(e);return a||(a=vt(e),wt.set(e,a)),a}function kt(e){let a=ua(e);return da(a,pa())}var Fe=[],ga=new WeakMap,yt=new WeakMap,at=new WeakMap,De=0,je=0;function ma(e,a,r,i,t,n){Fe.push({node:e,el:a,stage:r,glowEl:i,arcEl:t,accent:n,deadFrames:0}),xa()}function ba(e){let a=(e||Se).trim(),r=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(a);if(r){let t=r[1];return t.length===3?[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]:[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(a);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function tt(e,a){let[r,i,t]=ba(e);return`rgba(${r},${i},${t},${X(a).toFixed(3)})`}function ha(e,a){if(!e||yt.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let r=e.parentNode;if(!r)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",r.insertBefore(i,e),i.appendChild(e);let t=document.createElement("canvas");t.className="pp-wgk-reactive-trail",t.setAttribute("aria-hidden","true"),t.width=Math.max(1,e.width||480),t.height=Math.max(1,e.height||200),i.appendChild(t);let n={canvas:e,overlay:t,ctx:t.getContext("2d"),node:a.node,accent:a.accent,trails:[new Float32Array(ne),new Float32Array(ne),new Float32Array(ne)],deadFrames:0};a.overlayList.push(n),yt.set(e,n)}function fa(e,a,r,i){let t=at.get(e);return t?t.node=a:(t={node:a,accent:r,lastScan:0,childCount:-1,overlayList:[],meterList:[]},at.set(e,t),e.classList.add("pp-wgk--reactive")),(i-t.lastScan>350||t.childCount!==e.childElementCount)&&(t.lastScan=i,t.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(n=>ha(n,t)),t.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),t.overlayList=t.overlayList.filter(n=>n.canvas.isConnected&&n.overlay.isConnected),t}function wa(e,a,r){let i=e.canvas,t=e.overlay,n=e.ctx;if(!n||!t.isConnected)return;(t.width!==i.width||t.height!==i.height)&&(t.width=Math.max(1,i.width||480),t.height=Math.max(1,i.height||200));let s=t.width,o=t.height;n.clearRect(0,0,s,o);let c=r/1e3,d=a.level,h=a.peak,p=Math.min(1.4,a.spring),m=X(d*.62+p*.48+h*.18),f=Se;e.trails.pop();let y=new Float32Array(ne);for(let v=0;v<ne;v++){let M=a.wave[v]||0,R=Math.sin(c*2.2+v*.36)*.14+Math.sin(c*3.7+v*.91)*.05;y[v]=M*(.35+h*.9+p*.35)+R*(a.active?.25:.55)}e.trails.unshift(y),e.trails.length>3&&(e.trails.length=3),n.save(),n.globalCompositeOperation="lighter";let k=o*.58,x=o*(.04+Math.min(.14,m*.1+h*.055));for(let v=e.trails.length-1;v>=0;v--){let M=e.trails[v],R=(.1+m*.32)*(1-v*.3);n.beginPath();for(let F=0;F<ne;F++){let N=F/(ne-1)*s,S=k+M[F]*x;F===0?n.moveTo(N,S):n.lineTo(N,S)}n.strokeStyle=tt(f,R),n.lineWidth=Math.max(.7,(.8+m*1.35)*(1-v*.2)*(s/480)),n.lineJoin="round",n.shadowColor=f,n.shadowBlur=4+h*8+p*5,n.stroke()}let u=xe,b=Math.max(1,s*.0035),l=Math.max(1.2,(s-b*(u-1))/u-b),g=o*(.06+Math.min(.2,m*.15+p*.06));for(let v=0;v<u;v++){let M=a.spectrum[v]||0;!a.active&&M<.01&&(M=.05+.05*Math.max(0,Math.sin(c*2.4+v*.55)));let R=Math.pow(X(M),.85)*(.35+m*.75),F=Math.max(1,R*g),N=v*(l+b),S=n.createLinearGradient(0,o,0,o-F);S.addColorStop(0,tt(Se,.08+m*.18)),S.addColorStop(.65,tt(qe,.2+m*.3)),S.addColorStop(1,`rgba(74,222,128,${(.16+m*.42).toFixed(3)})`),n.fillStyle=S,n.shadowColor=f,n.shadowBlur=2+h*5,n.fillRect(N,o-F,l,F)}n.restore()}function rt(e){De=0;let a=!1;for(let r=Fe.length-1;r>=0;r--){let i=Fe[r];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&Fe.splice(r,1);continue}i.deadFrames=0,a=!0;let t=i.el.closest(".pp-wgk");t&&fa(t,i.node,i.accent,e);let n=kt(i.node),s=X(n.level*.52+n.peak*.42+n.kick*.55),o=re(n.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",s.toFixed(3)),i.stage.style.setProperty("--wgk-spring",o.toFixed(3)),i.stage.classList.toggle("is-hot",s>.3||n.kick>.25),i.glowEl&&(i.glowEl.style.opacity=re(.28+n.level*.32+o*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,o*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=o>.15?`drop-shadow(0 0 ${(2+o*6).toFixed(1)}px ${i.accent})`:"")}Fe.forEach(r=>{if(!r.el.isConnected)return;let i=r.el.closest(".pp-wgk");if(!i)return;let t=at.get(i);if(!t)return;let n=kt(t.node);i.style.setProperty("--wgk-level",n.level.toFixed(3)),i.style.setProperty("--wgk-peak",n.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",n.active);for(let s of t.overlayList)s.overlay.isConnected&&s.canvas.offsetParent!==null&&(a=!0,wa(s,n,e));for(let s of t.meterList){if(!s.isConnected)continue;let o=ga.get(s);if(!o)continue;let c=Number(s.dataset.ppSet||"0");e-c>160&&o.set(n.level,Math.max(n.peak,n.kick)),s.style.setProperty("--wgk-pulse",X(n.level*.5+n.kick*.7).toFixed(3))}}),a?(je=0,De=requestAnimationFrame(rt)):(je+=1,je<40&&(De=requestAnimationFrame(rt)))}function xa(){typeof requestAnimationFrame=="function"&&(De||(je=0,De=requestAnimationFrame(rt)))}var Ft={identifier:"com.riffbox.wam.sylenth-analog-4",name:"PocketProd Sylenth Analog 4",vendor:"PocketProd.",description:"Four-oscillator virtual analog polyphonic synth in Part A / Part B layers, each with 2 oscillators, resonant LP/BP/HP filter and Amp/Mod envelopes, plus a built-in step arpeggiator.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["instrument","synth","analog","virtual analog","arpeggiator","sylenth"],isInstrument:!0,website:"",hasAudioInput:!1,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!0,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},va=e=>{let a=globalThis,r=a.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:t}=r,n=Math.PI*2,s=(x,u,b)=>x<u?u:x>b?b:x,o=10,c=["Saw","Square","Pulse","Triangle","Sine","Noise"],d=[1,.5,.25,1/3,1/6],h=(x,u,b)=>{let l=u-Math.floor(u);return x===0?2*l-1:x===1?l<.5?.85:-.85:x===2?l<.28?.9:-.55:x===3?1-4*Math.abs(l-.5):x===4?Math.sin(n*l):b()},p=(x,u,b,l,g,v,M)=>x.stage===0?0:(x.stage===1?(x.level+=1/Math.max(.001,u)/v,x.level>=1&&(x.level=1,x.stage=2)):x.stage===2?x.level+=(l-x.level)*Math.min(1,1/Math.max(.002,b)/v):x.stage===3?x.level+=(l-x.level)*.01:(x.level-=x.level/Math.max(.004,g)/v,x.level<=3e-4&&(x.level=0,x.stage=0)),x.level),m=(x,u,b,l,g,v)=>new t(x,Object.assign({type:"float",label:u,defaultValue:b,minValue:l,maxValue:g},v||{})),f=(x,u,b,l)=>new t(x,{type:"choice",label:u,defaultValue:b,minValue:0,maxValue:l.length-1,choices:l}),y=()=>({active:!1,pitch:60,freq:261.6,vel:.8,gate:!1,age:0,arpTtl:0,ph:[0,0,0,0],ic1:[0,0],ic2:[0,0],amp:[{stage:0,level:0},{stage:0,level:0}],mod:[{stage:0,level:0},{stage:0,level:0}]});class k extends i{constructor(u){super(u),this._blocks=0,this._noiseSeed=19088743}_noise(){let u=this._noiseSeed;return u^=u<<13,u^=u>>>17,u^=u<<5,this._noiseSeed=u|0,this._noiseSeed/2147483648*.7}_generateWamParameterInfo(){let u=l=>{let g={};return g[`${l}Osc1Wave`]=f(`${l}Osc1Wave`,"Osc 1 Wave",0,c),g[`${l}Osc1Level`]=m(`${l}Osc1Level`,"Osc 1 Level",.75,0,1),g[`${l}Osc1Detune`]=m(`${l}Osc1Detune`,"Osc 1 Detune",0,-50,50,{units:"ct"}),g[`${l}Osc1Oct`]=f(`${l}Osc1Oct`,"Osc 1 Octave",2,["-2","-1","0","+1","+2"]),g[`${l}Osc2Wave`]=f(`${l}Osc2Wave`,"Osc 2 Wave",1,c),g[`${l}Osc2Level`]=m(`${l}Osc2Level`,"Osc 2 Level",.55,0,1),g[`${l}Osc2Detune`]=m(`${l}Osc2Detune`,"Osc 2 Detune",7,-50,50,{units:"ct"}),g[`${l}Osc2Oct`]=f(`${l}Osc2Oct`,"Osc 2 Octave",l==="a"?2:3,["-2","-1","0","+1","+2"]),g[`${l}FilterType`]=f(`${l}FilterType`,"Filter Type",0,["Low Pass","Band Pass","High Pass"]),g[`${l}Cutoff`]=m(`${l}Cutoff`,"Cutoff",2200,30,18e3,{units:"Hz",exponent:.6}),g[`${l}Res`]=m(`${l}Res`,"Resonance",.3,0,1),g[`${l}AmpA`]=m(`${l}AmpA`,"Amp Attack",.03,0,1),g[`${l}AmpD`]=m(`${l}AmpD`,"Amp Decay",.3,0,1),g[`${l}AmpS`]=m(`${l}AmpS`,"Amp Sustain",.75,0,1),g[`${l}AmpR`]=m(`${l}AmpR`,"Amp Release",.22,0,1),g[`${l}ModA`]=m(`${l}ModA`,"Mod Attack",.005,0,1),g[`${l}ModD`]=m(`${l}ModD`,"Mod Decay",.25,0,1),g[`${l}ModS`]=m(`${l}ModS`,"Mod Sustain",.2,0,1),g[`${l}ModR`]=m(`${l}ModR`,"Mod Release",.25,0,1),g[`${l}ModAmt`]=m(`${l}ModAmt`,"Filter Env Amount",.5,0,1),g[`${l}Level`]=m(`${l}Level`,"Layer Level",.72,0,1),g[`${l}Pan`]=m(`${l}Pan`,"Layer Pan",l==="a"?-.15:.15,-1,1),g},b={};for(let l=1;l<=8;l++)b[`arpStep${l}`]=m(`arpStep${l}`,`Step ${l}`,1,0,1,{discreteStep:1});return Object.assign({bpm:m("bpm","Tempo",120,60,180,{units:"BPM"}),arpOn:f("arpOn","Arpeggiator",0,["Off","On"]),arpMode:f("arpMode","Arp Mode",2,["Up","Down","Up-Down","Random"]),arpRate:f("arpRate","Arp Rate",2,["1/4","1/8","1/16","1/8T","1/16T"]),arpOctaves:f("arpOctaves","Arp Octaves",1,["1","2","3"]),arpGate:m("arpGate","Arp Gate",.65,.05,1),master:m("master","Master",.8,0,1)},u("a"),u("b"),b)}_initialize(){super._initialize(),this._sr=a.sampleRate||48e3,this._voices=[];for(let u=0;u<o;u++)this._voices.push(y());this._age=0,this._held=[],this._arpPhase=0,this._arpStep=0,this._arpIdx=0,this._arpDir=1,this._arpWasOn=!1}_heldList(){return this._held.slice().sort((b,l)=>b.pitch-l.pitch)}_arpNotes(u){let b=this._heldList(),l=[];for(let g=0;g<u;g++)for(let v of b)l.push({pitch:v.pitch+g*12,vel:v.vel});return l}_startVoice(u,b,l){let g=null,v=null;for(let R=0;R<o;R++){let F=this._voices[R];if(!F.active){g=F;break}(!v||F.age<v.age)&&(v=F)}g||(g=v);let M=440*Math.pow(2,(u-69)/12);g.active=!0,g.pitch=u,g.freq=M,g.vel=s(b,.05,1),g.gate=!0,g.age=++this._age,g.arpTtl=l||0;for(let R=0;R<4;R++)g.ph[R]=0;for(let R=0;R<2;R++)g.ic1[R]=0,g.ic2[R]=0,g.amp[R].stage=1,g.amp[R].level=0,g.mod[R].stage=1,g.mod[R].level=0}_releaseVoice(u){u.gate=!1;for(let b=0;b<2;b++)u.amp[b].stage!==0&&(u.amp[b].stage=4),u.mod[b].stage!==0&&(u.mod[b].stage=4)}_noteOn(u,b,l){if(!this._held.some(g=>g.pitch===u))this._held.push({pitch:u,vel:b});else{let g=this._held.find(v=>v.pitch===u);g&&(g.vel=b)}l||this._startVoice(u,b,0)}_noteOff(u,b){if(this._held=this._held.filter(l=>l.pitch!==u),!b)for(let l=0;l<o;l++){let g=this._voices[l];g.active&&g.gate&&g.pitch===u&&g.arpTtl<=0&&this._releaseVoice(g)}}_allOff(){this._held=[];for(let u=0;u<o;u++){let b=this._voices[u];b.active=!1,b.gate=!1,b.arpTtl=0;for(let l=0;l<2;l++)b.amp[l].stage=0,b.amp[l].level=0,b.mod[l].stage=0,b.mod[l].level=0}}_onMidi(u){let b=u&&u.bytes;if(!b||b.length<2)return;let l=b[0]&240,g=b[1]&127,v=b[2]==null?0:b[2]&127,M=this._parameterState.arpOn&&Math.round(this._parameterState.arpOn.value)===1;l===144&&v>0?this._noteOn(g,v/127,M):l===128||l===144&&v===0?this._noteOff(g,M):l===176&&(g===123||g===120)&&this._allOff()}_process(u,b,l,g){let v=g[0];if(!v||v.length===0)return;let M=v[0],R=v.length>1?v[1]:null,F=this._sr,N=this._parameterInterpolators,S=P=>N[P]?N[P].values[u]:0,J=s(S("bpm"),60,180),O=Math.round(S("arpOn"))===1,B=s(Math.round(S("arpMode")),0,3),G=s(Math.round(S("arpRate")),0,d.length-1),j=s(Math.round(S("arpOctaves"))+1,1,3),se=s(S("arpGate"),.05,1),pe=Math.max(1,Math.round(60/J*d[G]*se*F)),ie=[];for(let P=1;P<=8;P++)ie.push(Math.round(S(`arpStep${P}`))!==0);let le=s(S("master"),0,1)*.42,ce=[];for(let P of["a","b"])ce.push({wave1:s(Math.round(S(`${P}Osc1Wave`)),0,5),level1:s(S(`${P}Osc1Level`),0,1),det1:s(S(`${P}Osc1Detune`),-50,50),oct1:Math.round(S(`${P}Osc1Oct`))-2,wave2:s(Math.round(S(`${P}Osc2Wave`)),0,5),level2:s(S(`${P}Osc2Level`),0,1),det2:s(S(`${P}Osc2Detune`),-50,50),oct2:Math.round(S(`${P}Osc2Oct`))-2,fType:s(Math.round(S(`${P}FilterType`)),0,2),cutoff:s(S(`${P}Cutoff`),30,F*.42),res:s(S(`${P}Res`),0,1),ampP:[.002+Math.pow(s(S(`${P}AmpA`),0,1),2)*3,.005+Math.pow(s(S(`${P}AmpD`),0,1),2)*3,s(S(`${P}AmpS`),0,1),.005+Math.pow(s(S(`${P}AmpR`),0,1),2)*4],modP:[.002+Math.pow(s(S(`${P}ModA`),0,1),2)*3,.005+Math.pow(s(S(`${P}ModD`),0,1),2)*3,s(S(`${P}ModS`),0,1),.005+Math.pow(s(S(`${P}ModR`),0,1),2)*4],modAmt:s(S(`${P}ModAmt`),0,1),level:s(S(`${P}Level`),0,1),pan:s(S(`${P}Pan`),-1,1)});let fe=J/60/d[G]/F;if(!O&&this._arpWasOn){for(let P of this._voices)P.active&&P.arpTtl>0&&P.gate&&this._releaseVoice(P);this._arpPhase=0}this._arpWasOn=O;let de=this._voices,A=this._arpPhase,E=this._arpStep,L=this._arpIdx,W=this._arpDir;for(let P=u;P<b;P++){if(O&&(A+=fe,A>=1)){A-=1;let z=this._arpNotes(j);if(z.length>0&&ie[E]){let I=0;B===0?I=L%z.length:B===1?I=(z.length-1-L%z.length+z.length)%z.length:B===2?I=s(L,0,Math.max(0,z.length-1)):I=Math.floor(Math.random()*z.length);let me=z[I%z.length];this._startVoice(me.pitch,me.vel,pe),B===2?(L+=W,L>=z.length-1?(L=Math.max(0,z.length-1),W=-1):L<=0&&(L=0,W=1)):L++}E=E+1&7}let K=0,ee=0;for(let z=0;z<o;z++){let I=de[z];if(!I.active)continue;I.arpTtl>0&&(I.arpTtl--,I.arpTtl<=0&&I.gate&&this._releaseVoice(I));let me=!1;for(let H=0;H<2;H++){let T=ce[H],Xe=p(I.amp[H],T.ampP[0],T.ampP[1],T.ampP[2],T.ampP[3],F,I.gate),Ie=p(I.mod[H],T.modP[0],T.modP[1],T.modP[2],T.modP[3],F,I.gate);I.amp[H].stage!==0&&(me=!0);let Be=s(T.cutoff*Math.pow(2,Ie*T.modAmt*5),25,F*.44),V=Math.tan(Math.PI*Be/F),Ce=1/(.35+T.res*12),ye=1/(1+V*(V+Ce)),_e=V*ye,$e=V*_e,Ne=I.freq*Math.pow(2,T.oct1+T.det1/1200),Te=I.freq*Math.pow(2,T.oct2+T.det2/1200);I.ph[H*2]+=Ne/F,I.ph[H*2]>=1&&(I.ph[H*2]-=Math.floor(I.ph[H*2])),I.ph[H*2+1]+=Te/F,I.ph[H*2+1]>=1&&(I.ph[H*2+1]-=Math.floor(I.ph[H*2+1]));let _=(h(T.wave1,I.ph[H*2],()=>this._noise())*T.level1+h(T.wave2,I.ph[H*2+1],()=>this._noise())*T.level2)*.55,C=I.ic1[H],D=I.ic2[H],q=_-D,Y=ye*C+_e*q,U=D+_e*C+$e*q;C=2*Y-C,D=2*U-D,I.ic1[H]=C,I.ic2[H]=D;let Q=(T.fType===0?U:T.fType===1?Y:_-Ce*Y-U)*Xe*I.vel*T.level,ae=T.pan,oe=Math.cos((ae+1)*Math.PI*.25)*(ae<=0?1:Math.SQRT1_2)*1.1,we=Math.sin((ae+1)*Math.PI*.25)*(ae>=0?1:Math.SQRT1_2)*1.1;K+=Q*oe,ee+=Q*we}me||(I.active=!1,I.gate=!1)}let ve=Math.tanh(K*le*1.25)*.9,ke=Math.tanh(ee*le*1.25)*.9;M[P]=Number.isFinite(ve)?ve:0,R&&(R[P]=Number.isFinite(ke)?ke:0)}if(this._arpPhase=A,this._arpStep=E,this._arpIdx=L,this._arpDir=W,this._blocks++,this._blocks>=8){this._blocks=0;try{this.port.postMessage({__ppMeter:{active:this._voices.some(P=>P.active)}})}catch{}}}}if(!r.PocketProdSylenthAnalogProcessor){r.PocketProdSylenthAnalogProcessor=k;try{a.registerProcessor(e,k)}catch(x){console.warn(x)}}return k},Je=class extends gt{static async addModules(a,r){await super.addModules(a,r),await ue(a.audioWorklet,va,r)}constructor(a){super(a,{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}})}async setParameterValues(a){await super.setParameterValues(a);for(let r of Object.keys(a))this._onEvent({type:"wam-automation",data:a[r]})}async setState(a){if(await super.setState(a),a&&a.parameterValues)for(let r of Object.keys(a.parameterValues))this._onEvent({type:"wam-automation",data:a.parameterValues[r]})}},it=class extends ct{constructor(a,r){super(a,r),Object.assign(this._descriptor,Ft)}async createAudioNode(){await Je.addModules(this.audioContext,this.moduleId);let a=new Je(this);return await a._initialize(),a}async createGui(){let a=this.audioNode,r="#f59e0b",i="#38bdf8",t={},n={};try{let[w,_]=await Promise.all([a.getParameterInfo(),a.getParameterValues(!1)]);t=w||{},n=_||{}}catch(w){console.warn("SylenthAnalog GUI could not read parameters",w)}let s=new Map;for(let w of Object.values(t)){if(!w||typeof w!="object")continue;let _=typeof w.id=="string"&&w.id?w.id:"";_&&s.set(_,{...w,id:_})}let o=w=>{let _=n[w]?.value;return Number.isFinite(_)?_:s.get(w)?.defaultValue??0},c=(w,_)=>{s.get(w)&&Promise.resolve(a.setParameterValues({[w]:{id:w,value:_,normalized:!1}})).catch(()=>{})},d=w=>w>=1e3?`${(w/1e3).toFixed(2)} kHz`:`${Math.round(w)} Hz`,h=w=>`${Math.round(w*100)}%`,p=w=>`${Math.round(w*1e3)} ms`,m=w=>`${w>=0?"+":""}${Math.round(w)} ct`,f=w=>Math.abs(w)<.03?"C":w<0?`L${Math.round(-w*100)}`:`R${Math.round(w*100)}`,y=w=>`${Math.round(w)} BPM`,k=Lt({title:"Sylenth Analog 4",subtitle:"DUAL LAYER VA",tagline:"Metallic silver and anthracite dual-layer hardware synth with four oscillators, resonant filters, envelopes and step arp.",accent:r,variant:"silver",screws:!0,presetId:Ft.identifier,presets:[{name:"Arp Trance Gate",values:{bpm:120,arpOn:1,arpMode:2,arpRate:2,arpOctaves:0,arpGate:.42,arpStep1:1,arpStep2:0,arpStep3:1,arpStep4:1,arpStep5:0,arpStep6:1,arpStep7:1,arpStep8:0,aOsc1Wave:0,aOsc1Level:.8,aOsc1Detune:-9,aOsc1Oct:2,aOsc2Wave:2,aOsc2Level:.56,aOsc2Detune:9,aOsc2Oct:3,aFilterType:0,aCutoff:3400,aRes:.38,aAmpA:.004,aAmpD:.1,aAmpS:.2,aAmpR:.12,aModA:.004,aModD:.16,aModS:.08,aModR:.14,aModAmt:.64,aLevel:.8,aPan:-.2,bOsc1Wave:1,bOsc1Level:.6,bOsc1Detune:-6,bOsc1Oct:3,bOsc2Wave:4,bOsc2Level:.42,bOsc2Detune:7,bOsc2Oct:3,bFilterType:0,bCutoff:4200,bRes:.3,bAmpA:.003,bAmpD:.09,bAmpS:.16,bAmpR:.1,bModA:.004,bModD:.14,bModS:.1,bModR:.12,bModAmt:.55,bLevel:.58,bPan:.2,master:.8}},{name:"Init Hoover",values:{bpm:120,arpOn:0,arpMode:2,arpRate:2,arpOctaves:0,arpGate:.65,arpStep1:1,arpStep2:1,arpStep3:1,arpStep4:1,arpStep5:1,arpStep6:1,arpStep7:1,arpStep8:1,aOsc1Wave:0,aOsc1Level:.82,aOsc1Detune:-14,aOsc1Oct:1,aOsc2Wave:2,aOsc2Level:.7,aOsc2Detune:13,aOsc2Oct:1,aFilterType:0,aCutoff:6400,aRes:.24,aAmpA:.012,aAmpD:.3,aAmpS:.9,aAmpR:.32,aModA:.01,aModD:.3,aModS:.5,aModR:.3,aModAmt:.34,aLevel:.82,aPan:-.22,bOsc1Wave:0,bOsc1Level:.74,bOsc1Detune:15,bOsc1Oct:1,bOsc2Wave:2,bOsc2Level:.62,bOsc2Detune:-12,bOsc2Oct:1,bFilterType:0,bCutoff:5600,bRes:.22,bAmpA:.016,bAmpD:.32,bAmpS:.88,bAmpR:.34,bModA:.01,bModD:.3,bModS:.5,bModR:.3,bModAmt:.3,bLevel:.78,bPan:.22,master:.76}},{name:"Lush Polysynth",values:{bpm:120,arpOn:0,arpMode:2,arpRate:2,arpOctaves:0,arpGate:.65,arpStep1:1,arpStep2:1,arpStep3:1,arpStep4:1,arpStep5:1,arpStep6:1,arpStep7:1,arpStep8:1,aOsc1Wave:0,aOsc1Level:.7,aOsc1Detune:-13,aOsc1Oct:2,aOsc2Wave:3,aOsc2Level:.52,aOsc2Detune:12,aOsc2Oct:2,aFilterType:0,aCutoff:1900,aRes:.2,aAmpA:.32,aAmpD:.45,aAmpS:.84,aAmpR:.6,aModA:.28,aModD:.4,aModS:.45,aModR:.4,aModAmt:.26,aLevel:.72,aPan:-.28,bOsc1Wave:0,bOsc1Level:.64,bOsc1Detune:14,bOsc1Oct:2,bOsc2Wave:4,bOsc2Level:.46,bOsc2Detune:-10,bOsc2Oct:3,bFilterType:0,bCutoff:2400,bRes:.18,bAmpA:.4,bAmpD:.48,bAmpS:.82,bAmpR:.66,bModA:.3,bModD:.42,bModS:.45,bModR:.45,bModAmt:.22,bLevel:.64,bPan:.28,master:.78}},{name:"Punchy Pluck",values:{bpm:120,arpOn:0,arpMode:2,arpRate:2,arpOctaves:0,arpGate:.65,arpStep1:1,arpStep2:1,arpStep3:1,arpStep4:1,arpStep5:1,arpStep6:1,arpStep7:1,arpStep8:1,aOsc1Wave:0,aOsc1Level:.82,aOsc1Detune:-5,aOsc1Oct:3,aOsc2Wave:1,aOsc2Level:.48,aOsc2Detune:7,aOsc2Oct:2,aFilterType:0,aCutoff:1900,aRes:.44,aAmpA:.003,aAmpD:.16,aAmpS:.06,aAmpR:.18,aModA:.003,aModD:.14,aModS:.04,aModR:.16,aModAmt:.7,aLevel:.8,aPan:-.12,bOsc1Wave:3,bOsc1Level:.5,bOsc1Detune:4,bOsc1Oct:3,bOsc2Wave:4,bOsc2Level:.36,bOsc2Detune:-6,bOsc2Oct:3,bFilterType:0,bCutoff:2800,bRes:.34,bAmpA:.003,bAmpD:.14,bAmpS:.04,bAmpR:.2,bModA:.003,bModD:.12,bModS:.04,bModR:.14,bModAmt:.62,bLevel:.5,bPan:.18,master:.8}},{name:"Warm Analog Bass",values:{bpm:120,arpOn:0,arpMode:2,arpRate:2,arpOctaves:0,arpGate:.65,arpStep1:1,arpStep2:1,arpStep3:1,arpStep4:1,arpStep5:1,arpStep6:1,arpStep7:1,arpStep8:1,aOsc1Wave:0,aOsc1Level:.88,aOsc1Detune:-4,aOsc1Oct:1,aOsc2Wave:1,aOsc2Level:.6,aOsc2Detune:4,aOsc2Oct:1,aFilterType:0,aCutoff:440,aRes:.24,aAmpA:.004,aAmpD:.24,aAmpS:.86,aAmpR:.14,aModA:.004,aModD:.2,aModS:.3,aModR:.16,aModAmt:.44,aLevel:.86,aPan:0,bOsc1Wave:0,bOsc1Level:.46,bOsc1Detune:0,bOsc1Oct:0,bOsc2Wave:4,bOsc2Level:.42,bOsc2Detune:0,bOsc2Oct:1,bFilterType:0,bCutoff:340,bRes:.1,bAmpA:.005,bAmpD:.26,bAmpS:.84,bAmpR:.14,bModA:.005,bModD:.2,bModS:.25,bModR:.16,bModAmt:.2,bLevel:.44,bPan:0,master:.84}},{name:"Supersaw Anthem",values:{bpm:120,arpOn:0,arpMode:2,arpRate:2,arpOctaves:0,arpGate:.65,arpStep1:1,arpStep2:1,arpStep3:1,arpStep4:1,arpStep5:1,arpStep6:1,arpStep7:1,arpStep8:1,aOsc1Wave:0,aOsc1Level:.82,aOsc1Detune:-22,aOsc1Oct:2,aOsc2Wave:0,aOsc2Level:.66,aOsc2Detune:20,aOsc2Oct:3,aFilterType:0,aCutoff:7200,aRes:.2,aAmpA:.02,aAmpD:.35,aAmpS:.88,aAmpR:.42,aModA:.012,aModD:.3,aModS:.55,aModR:.35,aModAmt:.5,aLevel:.82,aPan:-.42,bOsc1Wave:0,bOsc1Level:.78,bOsc1Detune:24,bOsc1Oct:2,bOsc2Wave:2,bOsc2Level:.58,bOsc2Detune:-18,bOsc2Oct:3,bFilterType:0,bCutoff:7800,bRes:.18,bAmpA:.024,bAmpD:.35,bAmpS:.86,bAmpR:.46,bModA:.012,bModD:.3,bModS:.55,bModR:.35,bModAmt:.45,bLevel:.76,bPan:.42,master:.82}},{name:"Trance Lead",values:{bpm:140,arpOn:0,arpMode:2,arpRate:2,arpOctaves:0,arpGate:.65,arpStep1:1,arpStep2:1,arpStep3:1,arpStep4:1,arpStep5:1,arpStep6:1,arpStep7:1,arpStep8:1,aOsc1Wave:0,aOsc1Level:.84,aOsc1Detune:-9,aOsc1Oct:3,aOsc2Wave:2,aOsc2Level:.56,aOsc2Detune:9,aOsc2Oct:3,aFilterType:0,aCutoff:5400,aRes:.38,aAmpA:.008,aAmpD:.26,aAmpS:.78,aAmpR:.28,aModA:.006,aModD:.22,aModS:.35,aModR:.3,aModAmt:.54,aLevel:.8,aPan:-.16,bOsc1Wave:2,bOsc1Level:.66,bOsc1Detune:8,bOsc1Oct:3,bOsc2Wave:0,bOsc2Level:.5,bOsc2Detune:-8,bOsc2Oct:2,bFilterType:0,bCutoff:6200,bRes:.3,bAmpA:.01,bAmpD:.28,bAmpS:.74,bAmpR:.3,bModA:.006,bModD:.22,bModS:.35,bModR:.3,bModAmt:.46,bLevel:.62,bPan:.16,master:.8}},{name:"Detroit Bass",values:{bpm:128,arpOn:0,arpMode:2,arpRate:2,arpOctaves:0,arpGate:.65,arpStep1:1,arpStep2:1,arpStep3:1,arpStep4:1,arpStep5:1,arpStep6:1,arpStep7:1,arpStep8:1,aOsc1Wave:0,aOsc1Level:.86,aOsc1Detune:-3,aOsc1Oct:1,aOsc2Wave:4,aOsc2Level:.5,aOsc2Detune:3,aOsc2Oct:1,aFilterType:0,aCutoff:480,aRes:.36,aAmpA:.003,aAmpD:.2,aAmpS:.72,aAmpR:.12,aModA:.003,aModD:.12,aModS:.2,aModR:.14,aModAmt:.52,aLevel:.84,aPan:0,bOsc1Wave:1,bOsc1Level:.42,bOsc1Detune:0,bOsc1Oct:0,bOsc2Wave:4,bOsc2Level:.48,bOsc2Detune:2,bOsc2Oct:1,bFilterType:0,bCutoff:360,bRes:.14,bAmpA:.004,bAmpD:.22,bAmpS:.7,bAmpR:.12,bModA:.004,bModD:.14,bModS:.18,bModR:.14,bModAmt:.3,bLevel:.4,bPan:0,master:.86}},{name:"Sylenth Bell",values:{bpm:120,arpOn:0,arpMode:2,arpRate:2,arpOctaves:0,arpGate:.65,arpStep1:1,arpStep2:1,arpStep3:1,arpStep4:1,arpStep5:1,arpStep6:1,arpStep7:1,arpStep8:1,aOsc1Wave:4,aOsc1Level:.78,aOsc1Detune:-6,aOsc1Oct:3,aOsc2Wave:3,aOsc2Level:.5,aOsc2Detune:7,aOsc2Oct:4,aFilterType:0,aCutoff:6e3,aRes:.26,aAmpA:.003,aAmpD:.46,aAmpS:.06,aAmpR:.52,aModA:.003,aModD:.3,aModS:.1,aModR:.4,aModAmt:.62,aLevel:.76,aPan:-.2,bOsc1Wave:3,bOsc1Level:.58,bOsc1Detune:6,bOsc1Oct:3,bOsc2Wave:4,bOsc2Level:.48,bOsc2Detune:-9,bOsc2Oct:4,bFilterType:0,bCutoff:6800,bRes:.22,bAmpA:.004,bAmpD:.4,bAmpS:.05,bAmpR:.56,bModA:.004,bModD:.26,bModS:.08,bModR:.42,bModAmt:.56,bLevel:.6,bPan:.2,master:.78}}]}),x=k.root,u=k.body;x.classList.add("pp-sy"),x.style.background="repeating-linear-gradient(90deg, rgba(255,255,255,0.34) 0 1px, rgba(0,0,0,0.055) 1px 2px, rgba(255,255,255,0.13) 2px 4px), repeating-linear-gradient(0deg, rgba(255,255,255,0.1) 0 1px, rgba(0,0,0,0.035) 1px 3px), linear-gradient(162deg, #eef1f5 0%, #cdd3dc 24%, #a7aeb9 48%, #7c8490 74%, #545b66 100%)",x.style.setProperty("--wgk-ink","#131923"),x.style.setProperty("--wgk-ink-soft","#334155"),x.style.setProperty("--wgk-line","rgba(17,24,39,0.3)"),x.style.setProperty("--wgk-inset","rgba(17,24,39,0.16)"),x.style.setProperty("--wgk-value-bg","rgba(8,11,16,0.86)"),he("pp-sy-style",`.pp-sy .pp-wgk-head{align-items:center;}
.pp-sy .pp-wgk-tagline{color:#334155;font-weight:500;}
.pp-sy-lcd{display:flex;flex-direction:column;gap:2px;min-width:0;padding:8px 10px 7px;border-radius:9px;border:1px solid rgba(6,34,27,0.9);background:linear-gradient(165deg, #10261e 0%, #07140f 55%, #0a1d17 100%);box-shadow:inset 0 2px 7px rgba(0,0,0,0.85), inset 0 0 0 1px rgba(125,211,252,0.08), 0 1px 0 rgba(255,255,255,0.55);font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-sy-lcd-head{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;font-size:7.5px;font-weight:700;letter-spacing:0.12em;color:#67e8f9;text-transform:uppercase;}
.pp-sy-lcd-head span:last-child{color:#86d9a8;flex:none;}
.pp-sy-lcd-main{font-size:14px;font-weight:700;letter-spacing:0.02em;line-height:1.2;color:#fde68a;text-shadow:0 0 10px rgba(251,191,36,0.28);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-sy-lcd-meta{font-size:7.5px;font-weight:600;letter-spacing:0.03em;color:#9fd3b4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pp-sy-lcd-wave{display:block;width:100%;height:34px;margin-top:2px;border-radius:4px;background:#040c09;}
.pp-sy-layer-switch{display:flex;flex-direction:column;gap:4px;min-width:0;padding:5px;border-radius:10px;border:1px solid rgba(17,24,39,0.3);background:linear-gradient(180deg, rgba(34,40,48,0.95), rgba(14,17,22,0.96));box-shadow:inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 5px rgba(0,0,0,0.25);}
.pp-sy-layer-switch .pp-wgk-btns{gap:5px;}
.pp-sy-layer-switch .pp-wgk-btn{min-height:40px;border-radius:7px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:10px;letter-spacing:0.1em;border-color:rgba(255,255,255,0.18);}
.pp-sy-dark{display:flex;flex-direction:column;gap:7px;min-width:0;padding:8px;border-radius:11px;border:1px solid rgba(255,255,255,0.14);background:repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0 1px, rgba(0,0,0,0.1) 1px 3px), linear-gradient(160deg, #2a2f37 0%, #13161b 50%, #1f242c 100%);color:#eef2f8;box-shadow:inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -2px 5px rgba(0,0,0,0.55), 0 3px 8px rgba(0,0,0,0.28);--wgk-ink:#f3f6fb;--wgk-ink-soft:#9aa7b9;--wgk-line:rgba(255,255,255,0.13);--wgk-inset:rgba(0,0,0,0.28);--wgk-value-bg:rgba(0,0,0,0.56);}
.pp-sy-dark .pp-wgk-section{color:#fbbf24;}
.pp-sy-dark .pp-wgk-section::after{background:linear-gradient(90deg, rgba(251,191,36,0.5), transparent);}
.pp-sy-module{display:flex;flex-direction:column;gap:5px;min-width:0;padding:6px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);background:rgba(0,0,0,0.22);}
.pp-sy-module-head,.pp-sy-minihead{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#fbbf24;}
.pp-sy-module-head{display:flex;align-items:center;gap:5px;color:#e2e8f0;}
.pp-sy-module-head::before{content:"";width:5px;height:5px;border-radius:50%;background:currentColor;box-shadow:0 0 7px currentColor;flex:none;}
.pp-sy-field{display:flex;flex-direction:column;gap:3px;min-width:0;}
.pp-sy-field-label{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#93a3b8;}
.pp-sy-dark .pp-wgk-btn{min-height:32px;padding:0 2px;border-radius:6px;font-size:8px;letter-spacing:0;border-color:rgba(255,255,255,0.14);background:linear-gradient(180deg, rgba(255,255,255,0.1), rgba(0,0,0,0.28));color:#cbd5e1;}
.pp-sy-dark .pp-wgk-btn[aria-pressed="true"]{color:#fff8e6;}
.pp-sy-steps{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;min-width:0;}
.pp-sy-step{min-width:0;min-height:36px;padding:0;border-radius:6px;border:1px solid rgba(255,255,255,0.14);background:linear-gradient(180deg, #343a42 0%, #171b21 50%, #0e1116 100%);color:#8fa0b5;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:9px;font-weight:700;cursor:pointer;touch-action:manipulation;box-shadow:inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 4px rgba(0,0,0,0.5);}
.pp-sy-step[aria-pressed="true"]{border-color:#fbbf24;color:#1b1306;background:linear-gradient(180deg, #fcd34d 0%, #f59e0b 55%, #b45309 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,0.6), 0 0 10px rgba(251,191,36,0.45);}
.pp-sy-steps-label{display:flex;align-items:center;justify-content:space-between;gap:6px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#93a3b8;}
.pp-sy-steps-label span:last-child{color:#fbbf24;}
.pp-sy-out-note{padding:5px 8px;border-radius:8px;border:1px solid rgba(17,24,39,0.24);background:rgba(255,255,255,0.22);font-family:"JetBrains Mono",ui-monospace,monospace;font-size:7.5px;font-weight:700;letter-spacing:0.06em;color:#334155;display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;}
@media (max-width:350px){
  .pp-sy .pp-wgk-title-wrap{flex-basis:100%;}
  .pp-sy .pp-wgk-subtitle{text-align:left;}
  .pp-sy-lcd-main{font-size:12px;}
  .pp-sy-steps{grid-template-columns:repeat(4,minmax(0,1fr));}
}`);let b=document.createElement("div");b.className="pp-sy-lcd";let l=document.createElement("div");l.className="pp-sy-lcd-head";let g=document.createElement("span");g.textContent="PROGRAM A01 \xB7 PART A";let v=document.createElement("span");v.textContent="LCD \xB7 VA",l.append(g,v);let M=document.createElement("div");M.className="pp-sy-lcd-main";let R=document.createElement("div");R.className="pp-sy-lcd-meta";let F=document.createElement("canvas");F.width=520,F.height=68,F.className="pp-sy-lcd-wave",F.setAttribute("aria-label","Sylenth Analog 4 LCD waveform"),b.append(l,M,R,F),u.appendChild(b);let N=!0,S=new Map,J=new Map,O=new Map,B=(w,_=0)=>{let C=S.get(w);if(C)return C.getValue();let D=o(w);return Number.isFinite(D)?D:_},G=w=>{let _=J.get(w);return _?_.getIndex():Math.round(o(w))},j=(w,_,C={})=>{let D=s.get(_);if(!D)return null;let q=C.accent||r,Y=C.size||48,U=Rt(a,D,o(_),{accent:q,size:Y,cap:C.cap||"obsidian",label:C.label||D.label,format:C.format,pointerColor:C.pointerColor,onInput:$=>{c(_,$),N=!0}});return S.set(_,U),w.appendChild(U.el),U},se=(w,_,C={})=>{let D=s.get(_);if(!D)return null;let q=Array.isArray(D.choices)&&D.choices.length?D.choices:["Off","On"],Y=C.columns||Math.min(4,q.length),U=C.accent||r,$=st(q,Math.round(o(_)),{accent:U,columns:Y,variant:C.variant||"segment",ariaLabel:C.label||D.label||_,node:a,paramId:_,defaultIndex:Math.round(D.defaultValue??0),onChange:oe=>{c(_,oe),N=!0}});J.set(_,$),O.set(_,oe=>{$.setIndex(Math.round(oe)),N=!0});let Q=document.createElement("div");Q.className="pp-sy-field";let ae=document.createElement("span");return ae.className="pp-sy-field-label",ae.textContent=C.labelText||D.label||_,Q.append(ae,$.el),w.appendChild(Q),$},pe=document.createElement("div");pe.className="pp-sy-layer-switch";let ie=[],le=0,ce=st(["PART A","PART B"],0,{accent:r,variant:"push",columns:2,ariaLabel:"Synth layer",onChange:w=>{le=w,ie.forEach((_,C)=>{_.style.display=C===w?"":"none"}),N=!0}});pe.appendChild(ce.el),u.appendChild(pe);let fe=(w,_,C)=>{let D=Qe("pp-sy-dark pp-sy-layer");D.appendChild(Pe(`Part ${_} \xB7 Oscillators`));let q=ge(2,{gap:"8px",narrowCols:1});for(let Z=1;Z<=2;Z++){let te=document.createElement("div");te.className="pp-sy-module";let Le=document.createElement("div");Le.className="pp-sy-module-head",Le.textContent=`OSC ${Z}`,te.appendChild(Le),se(te,`${w}Osc${Z}Wave`,{labelText:`Osc ${Z} Wave`,columns:3,accent:C}),se(te,`${w}Osc${Z}Oct`,{labelText:`Osc ${Z} Octave`,columns:5,accent:C});let Me=ge(2,{gap:"6px 4px",narrowCols:2});j(Me,`${w}Osc${Z}Level`,{accent:C,size:46,label:"Level",format:h}),j(Me,`${w}Osc${Z}Detune`,{accent:C,size:46,label:"Detune",format:m}),te.appendChild(Me),q.appendChild(te)}D.appendChild(q),D.appendChild(Pe(`Part ${_} \xB7 Resonant Filter`));let Y=document.createElement("div");Y.className="pp-sy-module",se(Y,`${w}FilterType`,{labelText:"Filter Type",columns:3,accent:"#34d399"});let U=ge(3,{gap:"7px 4px",narrowCols:2});j(U,`${w}Cutoff`,{accent:"#34d399",size:48,label:"Cutoff",format:d}),j(U,`${w}Res`,{accent:"#34d399",size:48,label:"Resonance",format:h}),j(U,`${w}ModAmt`,{accent:"#34d399",size:48,label:"Env Amount",format:h}),Y.appendChild(U),D.appendChild(Y),D.appendChild(Pe(`Part ${_} \xB7 Envelopes`));let $=document.createElement("div");$.className="pp-sy-module";let Q=document.createElement("div");Q.className="pp-sy-minihead",Q.textContent="Amp Envelope",$.appendChild(Q);let ae=ge(4,{gap:"7px 4px",narrowCols:2});["A","D","S","R"].forEach((Z,te)=>{j(ae,`${w}Amp${Z}`,{accent:C,size:46,label:["Attack","Decay","Sustain","Release"][te],format:te===2?h:p})}),$.appendChild(ae);let oe=document.createElement("div");oe.className="pp-sy-minihead",oe.textContent="Mod Envelope",$.appendChild(oe);let we=ge(4,{gap:"7px 4px",narrowCols:2});return["A","D","S","R"].forEach((Z,te)=>{j(we,`${w}Mod${Z}`,{accent:i,size:46,label:["Attack","Decay","Sustain","Release"][te],format:te===2?h:p})}),$.appendChild(we),D.appendChild($),D};ie[0]=fe("a","A",r),ie[1]=fe("b","B",i),ie[1].style.display="none",u.append(ie[0],ie[1]);let de=Qe("pp-sy-dark");de.appendChild(Pe("Arpeggiator & Step Sequencer"));let A=ge(2,{gap:"7px 6px",narrowCols:2});se(A,"arpOn",{labelText:"Arpeggiator",columns:2,accent:"#34d399"}),se(A,"arpMode",{labelText:"Arp Mode",columns:2,accent:"#34d399"}),se(A,"arpOctaves",{labelText:"Octaves",columns:3,accent:"#34d399"}),se(A,"arpRate",{labelText:"Arp Rate",columns:3,accent:"#34d399"}),de.appendChild(A);let E=ge(2,{gap:"7px 6px",narrowCols:2});j(E,"arpGate",{accent:"#34d399",size:50,label:"Arp Gate",format:h}),j(E,"bpm",{accent:"#34d399",size:50,label:"Tempo",format:y}),de.appendChild(E);let L=document.createElement("div");L.className="pp-sy-steps-label";let W=document.createElement("span");W.textContent="8-Step Trigger Pattern";let P=document.createElement("span");P.textContent="TOUCH TO TOGGLE",L.append(W,P),de.appendChild(L);let K=document.createElement("div");K.className="pp-sy-steps";let ee=[],ve=[];for(let w=1;w<=8;w++){let _=document.createElement("button");_.type="button",_.className="pp-sy-step",_.textContent=String(w),_.setAttribute("aria-label",`Arp step ${w}`);let C=o(`arpStep${w}`)>=.5;ee.push(C),_.setAttribute("aria-pressed",String(C)),_.addEventListener("click",()=>{ee[w-1]=!ee[w-1],_.setAttribute("aria-pressed",String(ee[w-1])),c(`arpStep${w}`,ee[w-1]?1:0),N=!0}),ve.push(_),K.appendChild(_)}de.appendChild(K),u.appendChild(de);let ke=Qe("pp-sy-dark");ke.appendChild(Pe("Output & Layer Mix"));let z=ge(3,{gap:"8px 4px",narrowCols:2});j(z,"aLevel",{accent:r,size:50,label:"Part A Level",format:h}),j(z,"aPan",{accent:r,size:50,label:"Part A Pan",format:f}),j(z,"bLevel",{accent:i,size:50,label:"Part B Level",format:h}),j(z,"bPan",{accent:i,size:50,label:"Part B Pan",format:f}),j(z,"master",{accent:"#f8fafc",size:52,label:"Master",format:h}),ke.appendChild(z),u.appendChild(ke);let I=document.createElement("div");I.className="pp-sy-out-note",I.innerHTML="<span>4 OSC \xB7 2 LAYERS \xB7 8 VOICES</span><span>DUAL LAYER VA \xB7 LCD</span>",u.appendChild(I);let me=s.get("aOsc1Wave")?.choices&&s.get("aOsc1Wave").choices.length?s.get("aOsc1Wave").choices:["Saw","Square","Pulse","Triangle","Sine","Noise"],H=s.get("aFilterType")?.choices&&s.get("aFilterType").choices.length?s.get("aFilterType").choices:["Low Pass","Band Pass","High Pass"],T=()=>{let w=le===0?"a":"b",_=me[G(`${w}Osc1Wave`)]||"Saw",C=me[G(`${w}Osc2Wave`)]||"Saw",D=H[G(`${w}FilterType`)]||"Low Pass",q=B(`${w}Cutoff`,2200),Y=Math.round(B("bpm",120)),U=G("arpOn")?"ON":"OFF",$=Math.round(Xe());g.textContent=`PROGRAM A01 \xB7 PART ${w.toUpperCase()}`,v.textContent=`A ${Math.round(B("aLevel",.72)*100)}% \xB7 B ${Math.round(B("bLevel",.72)*100)}%`,M.textContent=`${_.toUpperCase()} 1 + ${C.toUpperCase()} 2`,R.textContent=`${D.toUpperCase()} ${d(q)} \xB7 ${Y} BPM \xB7 ARP ${U} \xB7 MIX ${$}%`},Xe=()=>Ie((B("aLevel",.72)*.5+B("bLevel",.72)*.5)*100,0,100),Ie=(w,_,C)=>Math.max(_,Math.min(C,w)),Be=w=>{let _=w&&w.detail&&w.detail.data;if(!_||!_.id)return;let C=s.get(_.id);if(!C)return;let D=Number(_.value);if(!Number.isFinite(D))return;_.normalized&&(D=C.minValue+D*(C.maxValue-C.minValue));let q=S.get(_.id);q&&q.setFromCode(D);let Y=O.get(_.id);Y&&Y(D);let U=/^arpStep([1-8])$/.exec(_.id);if(U){let $=parseInt(U[1],10)-1;ee[$]=D>=.5,ve[$]&&ve[$].setAttribute("aria-pressed",String(ee[$]))}N=!0};a.addEventListener("wam-automation",Be);let V=F.getContext("2d"),Ce=(w,_)=>{let C=_-Math.floor(_);return w===0?2*C-1:w===1?C<.5?1:-1:w===2?C<.25?1:-1:w===3?1-4*Math.abs(C-.5):w===4?Math.sin(C*Math.PI*2):Math.sin(C*17.3+.5)*Math.sin(C*5.7)*.9},ye=0,_e=!0,$e=0,Ne=0,Te=()=>{if(_e){if($e+=.016,Ne+=1,V){let w=F.width,_=F.height,C=_*.52,D=V.createLinearGradient(0,0,0,_);D.addColorStop(0,"#061812"),D.addColorStop(.6,"#04100b"),D.addColorStop(1,"#082018"),V.fillStyle=D,V.fillRect(0,0,w,_),V.strokeStyle="rgba(103,232,249,0.09)",V.lineWidth=1;for(let $=0;$<=w;$+=52)V.beginPath(),V.moveTo($+.5,0),V.lineTo($+.5,_),V.stroke();for(let $=0;$<=_;$+=17)V.beginPath(),V.moveTo(0,$+.5),V.lineTo(w,$+.5),V.stroke();V.strokeStyle="rgba(253,230,138,0.16)",V.beginPath(),V.moveTo(0,C),V.lineTo(w,C),V.stroke();let q=typeof a.getMeterState=="function"?a.getMeterState():{active:!1},Y=q&&q.active?1.22:1,U=le===0?"#fbbf24":"#38bdf8";for(let $=1;$>=0;$--){let Q=$===0?"a":"b",ae=G(`${Q}Osc1Wave`),oe=G(`${Q}Osc2Wave`),we=B(`${Q}Osc1Level`,.75),Z=B(`${Q}Osc2Level`,.55),te=B(`${Q}Osc1Detune`,0)/50,Le=B(`${Q}Osc2Detune`,7)/50,Me=G(`${Q}Osc1Oct`)-2,Vt=G(`${Q}Osc2Oct`)-2,Re=$===le,ot=_*.34*(Re?1:.45)*Y*(.35+.65*Math.max(we,Z*.8));if(ot){V.save(),V.globalAlpha=Re?1:.28,V.strokeStyle=Re?U:$===0?"#f59e0b":"#22d3ee",V.lineWidth=Re?2.2:1.2,Re&&(V.shadowColor=U,V.shadowBlur=9),V.beginPath();for(let Ae=0;Ae<=w;Ae+=3){let pt=Ae/w*(4.2+Me*.9)+$e*(.45+.1*Me),Dt=Ce(ae,pt*(1+te*.018+.009)),It=Ce(oe,pt*(1+Vt*.5)*(1+Le*.024+.006)+.18),Bt=Dt*we*.72+It*Z*.55,lt=C-Ie(Bt,-1.25,1.25)*ot;Ae===0?V.moveTo(Ae,lt):V.lineTo(Ae,lt)}V.stroke(),V.restore()}}V.fillStyle="rgba(134,217,168,0.8)",V.font='700 9px "JetBrains Mono", ui-monospace, monospace',V.textAlign="left",V.textBaseline="top",V.fillText(`PART ${le===0?"A":"B"} \xB7 LIVE`,8,5),V.textAlign="right",V.fillStyle="rgba(253,230,138,0.75)",V.fillText(q&&q.active?"\u25CF VOICES ACTIVE":"\u25CB READY",w-8,5)}(N||Ne%24===0)&&(N=!1,T()),ye=requestAnimationFrame(Te)}};return T(),ye=requestAnimationFrame(Te),x.disconnectGui=()=>{_e=!1,cancelAnimationFrame(ye),a.removeEventListener("wam-automation",Be)},x}destroyGui(a){a&&typeof a.disconnectGui=="function"&&a.disconnectGui(),a&&typeof a.remove=="function"&&a.remove()}};export{it as default};
