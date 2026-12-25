var Ea=class{static get isWebAudioModuleConstructor(){return!0}static createInstance(e,r,n){return new this(e,r).initialize(n)}constructor(e,r){this._groupId=e,this._audioContext=r,this._initialized=!1,this._audioNode=void 0,this._timestamp=performance.now(),this._guiModuleUrl=void 0,this._descriptorUrl="./descriptor.json",this._descriptor={identifier:"com.webaudiomodule.default",name:`WebAudioModule_${this.constructor.name}`,vendor:"WebAudioModuleVendor",description:"",version:"0.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:[],isInstrument:!1,website:"",hasAudioInput:!0,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!0,hasMidiInput:!0,hasMidiOutput:!0,hasMpeInput:!0,hasMpeOutput:!0,hasOscInput:!0,hasOscOutput:!0,hasSysexInput:!0,hasSysexOutput:!0}}get isWebAudioModule(){return!0}get groupId(){return this._groupId}get moduleId(){return this.descriptor.identifier}get instanceId(){return this.moduleId+this._timestamp}get descriptor(){return this._descriptor}get identifier(){return this.descriptor.identifier}get name(){return this.descriptor.name}get vendor(){return this.descriptor.vendor}get audioContext(){return this._audioContext}get audioNode(){return this.initialized||console.warn("WAM should be initialized before getting the audioNode"),this._audioNode}set audioNode(e){this._audioNode=e}get initialized(){return this._initialized}set initialized(e){this._initialized=e}async createAudioNode(e){throw new TypeError("createAudioNode() not provided")}async initialize(e){return this._audioNode||(this.audioNode=await this.createAudioNode()),this.initialized=!0,this}async _loadGui(){let e=this._guiModuleUrl;if(!e)throw new TypeError("Gui module not found");return import(e)}async _loadDescriptor(){let e=this._descriptorUrl;if(!e)throw new TypeError("Descriptor not found");let n=await(await fetch(e)).json();return Object.assign(this._descriptor,n),this._descriptor}async createGui(){if(this.initialized||console.warn("Plugin should be initialized before getting the gui"),!this._guiModuleUrl)return;let{createElement:e}=await this._loadGui();return e(this)}destroyGui(){}},Xt=Ea,Ma=e=>{let r=globalThis;class n{static getStorageForCapacity(a,s){if(!s.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let o=8+(a+1)*s.BYTES_PER_ELEMENT;return new SharedArrayBuffer(o)}constructor(a,s){if(!s.BYTES_PER_ELEMENT)throw new Error("Pass a concrete typed array class as second argument");this._Type=s,this._capacity=(a.byteLength-8)/s.BYTES_PER_ELEMENT,this.buf=a,this.write_ptr=new Uint32Array(this.buf,0,1),this.read_ptr=new Uint32Array(this.buf,4,1),this.storage=new s(this.buf,8,this._capacity)}get type(){return this._Type.name}push(a){let s=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if((o+1)%this._storageCapacity()===s)return 0;let l=Math.min(this._availableWrite(s,o),a.length),d=Math.min(this._storageCapacity()-o,l),p=l-d;return this._copy(a,0,this.storage,o,d),this._copy(a,d,this.storage,0,p),Atomics.store(this.write_ptr,0,(o+l)%this._storageCapacity()),l}pop(a){let s=Atomics.load(this.read_ptr,0),o=Atomics.load(this.write_ptr,0);if(o===s)return 0;let l=!Number.isInteger(a),d=Math.min(this._availableRead(s,o),l?a.length:a);if(l){let p=Math.min(this._storageCapacity()-s,d),b=d-p;this._copy(this.storage,s,a,0,p),this._copy(this.storage,0,a,p,b)}return Atomics.store(this.read_ptr,0,(s+d)%this._storageCapacity()),d}get empty(){let a=Atomics.load(this.read_ptr,0);return Atomics.load(this.write_ptr,0)===a}get full(){let a=Atomics.load(this.read_ptr,0);return(Atomics.load(this.write_ptr,0)+1)%this._capacity!==a}get capacity(){return this._capacity-1}get availableRead(){let a=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);return this._availableRead(a,s)}get availableWrite(){let a=Atomics.load(this.read_ptr,0),s=Atomics.load(this.write_ptr,0);return this._availableWrite(a,s)}_availableRead(a,s){return s>a?s-a:s+this._storageCapacity()-a}_availableWrite(a,s){let o=a-s-1;return s>=a&&(o+=this._storageCapacity()),o}_storageCapacity(){return this._capacity}_copy(a,s,o,l,d){for(let p=0;p<d;p++)o[l+p]=a[s+p]}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.RingBuffer||(i.RingBuffer=n)}return n},Zt=Ma,Sa=e=>{let r=globalThis;class n{static DefaultArrayCapacity=2;static getStorageForEventCapacity(a,s,o,l=void 0){if(l===void 0?l=n.DefaultArrayCapacity:l=Math.max(l,n.DefaultArrayCapacity),!o.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");let d=s*l;return a.getStorageForCapacity(d,o)}constructor(a,s,o,l,d=void 0){if(!l.BYTES_PER_ELEMENT)throw new Error("Pass in a ArrayBuffer subclass");this._arrayLength=o,this._arrayType=l,this._arrayElementSizeBytes=l.BYTES_PER_ELEMENT,this._arraySizeBytes=this._arrayLength*this._arrayElementSizeBytes,this._sab=s,d===void 0?d=n.DefaultArrayCapacity:d=Math.max(d,n.DefaultArrayCapacity),this._arrayArray=new l(this._arrayLength),this._rb=new a(this._sab,l)}write(a){if(a.length!==this._arrayLength||this._rb.availableWrite<this._arrayLength)return!1;let o=!0;return this._rb.push(a)!=this._arrayLength&&(o=!1),o}read(a,s){if(a.length!==this._arrayLength)return!1;let o=this._rb.availableRead;if(o<this._arrayLength)return!1;s&&o>this._arrayLength&&this._rb.pop(o-this._arrayLength);let l=!1;return this._rb.pop(a)===this._arrayLength&&(l=!0),l}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamArrayRingBuffer||(i.WamArrayRingBuffer=n)}return n},Pa=Sa;var Aa=e=>{let r=globalThis;class n{static DefaultExtraBytesPerEvent=64;static WamEventBaseBytes=13;static WamAutomationEventBytes=n.WamEventBaseBytes+2+8+1;static WamTransportEventBytes=n.WamEventBaseBytes+4+8+8+1+1+1;static WamMidiEventBytes=n.WamEventBaseBytes+1+1+1;static WamBinaryEventBytes=n.WamEventBaseBytes+4;static getStorageForEventCapacity(a,s,o=void 0){o===void 0?o=n.DefaultExtraBytesPerEvent:o=Math.max(o,n.DefaultExtraBytesPerEvent);let l=(Math.max(n.WamAutomationEventBytes,n.WamTransportEventBytes,n.WamMidiEventBytes,n.WamBinaryEventBytes)+o)*s;return a.getStorageForCapacity(l,Uint8Array)}constructor(a,s,o,l=void 0){this._eventSizeBytes={},this._encodeEventType={},this._decodeEventType={},["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc","wam-info"].forEach((p,b)=>{let c=0;switch(p){case"wam-automation":c=n.WamAutomationEventBytes;break;case"wam-transport":c=n.WamTransportEventBytes;break;case"wam-mpe":case"wam-midi":c=n.WamMidiEventBytes;break;case"wam-osc":case"wam-sysex":case"wam-info":c=n.WamBinaryEventBytes;break;default:break}this._eventSizeBytes[p]=c,this._encodeEventType[p]=b,this._decodeEventType[b]=p}),this._parameterCode=0,this._parameterCodes={},this._encodeParameterId={},this._decodeParameterId={},this.setParameterIds(o),this._sab=s,l===void 0?l=n.DefaultExtraBytesPerEvent:l=Math.max(l,n.DefaultExtraBytesPerEvent),this._eventBytesAvailable=Math.max(n.WamAutomationEventBytes,n.WamTransportEventBytes,n.WamMidiEventBytes,n.WamBinaryEventBytes)+l,this._eventBytes=new ArrayBuffer(this._eventBytesAvailable),this._eventBytesView=new DataView(this._eventBytes),this._rb=new a(this._sab,Uint8Array),this._eventSizeArray=new Uint8Array(this._eventBytes,0,4),this._eventSizeView=new DataView(this._eventBytes,0,4)}_writeHeader(a,s,o){let l=0;return this._eventBytesView.setUint32(l,a),l+=4,this._eventBytesView.setUint8(l,this._encodeEventType[s]),l+=1,this._eventBytesView.setFloat64(l,Number.isFinite(o)?o:-1),l+=8,l}_encode(a){let s=0,{type:o,time:l}=a;switch(a.type){case"wam-automation":{if(!(a.data.id in this._encodeParameterId))break;let d=this._eventSizeBytes[o];s=this._writeHeader(d,o,l);let{data:p}=a,b=this._encodeParameterId[p.id],{value:c,normalized:f}=p;this._eventBytesView.setUint16(s,b),s+=2,this._eventBytesView.setFloat64(s,c),s+=8,this._eventBytesView.setUint8(s,f?1:0),s+=1}break;case"wam-transport":{let d=this._eventSizeBytes[o];s=this._writeHeader(d,o,l);let{data:p}=a,{currentBar:b,currentBarStarted:c,tempo:f,timeSigNumerator:v,timeSigDenominator:k,playing:m}=p;this._eventBytesView.setUint32(s,b),s+=4,this._eventBytesView.setFloat64(s,c),s+=8,this._eventBytesView.setFloat64(s,f),s+=8,this._eventBytesView.setUint8(s,v),s+=1,this._eventBytesView.setUint8(s,k),s+=1,this._eventBytesView.setUint8(s,m?1:0),s+=1}break;case"wam-mpe":case"wam-midi":{let d=this._eventSizeBytes[o];s=this._writeHeader(d,o,l);let{data:p}=a,{bytes:b}=p,c=0;for(;c<3;)this._eventBytesView.setUint8(s,b[c]),s+=1,c++}break;case"wam-osc":case"wam-sysex":case"wam-info":{let d=null;if(a.type==="wam-info"){let{data:v}=a;d=new TextEncoder().encode(v.instanceId)}else{let{data:v}=a;d=v.bytes}let p=d.length,b=this._eventSizeBytes[o];s=this._writeHeader(b+p,o,l),this._eventBytesView.setUint32(s,p),s+=4;let c=s+p;c>this._eventBytesAvailable&&console.error(`Event requires ${c} bytes but only ${this._eventBytesAvailable} have been allocated!`),new Uint8Array(this._eventBytes,s,p).set(d),s+=p}break;default:break}return new Uint8Array(this._eventBytes,0,s)}_decode(){let a=0,s=this._decodeEventType[this._eventBytesView.getUint8(a)];a+=1;let o=this._eventBytesView.getFloat64(a);switch(o===-1&&(o=void 0),a+=8,s){case"wam-automation":{let l=this._eventBytesView.getUint16(a);a+=2;let d=this._eventBytesView.getFloat64(a);a+=8;let p=!!this._eventBytesView.getUint8(a);if(a+=1,!(l in this._decodeParameterId))break;let b=this._decodeParameterId[l];return{type:s,time:o,data:{id:b,value:d,normalized:p}}}case"wam-transport":{let l=this._eventBytesView.getUint32(a);a+=4;let d=this._eventBytesView.getFloat64(a);a+=8;let p=this._eventBytesView.getFloat64(a);a+=8;let b=this._eventBytesView.getUint8(a);a+=1;let c=this._eventBytesView.getUint8(a);a+=1;let f=this._eventBytesView.getUint8(a)==1;return a+=1,{type:s,time:o,data:{currentBar:l,currentBarStarted:d,tempo:p,timeSigNumerator:b,timeSigDenominator:c,playing:f}}}case"wam-mpe":case"wam-midi":{let l=[0,0,0],d=0;for(;d<3;)l[d]=this._eventBytesView.getUint8(a),a+=1,d++;return{type:s,time:o,data:{bytes:l}}}case"wam-osc":case"wam-sysex":case"wam-info":{let l=this._eventBytesView.getUint32(a);a+=4;let d=new Uint8Array(l);if(d.set(new Uint8Array(this._eventBytes,a,l)),a+=l,s==="wam-info"){let b={instanceId:new TextDecoder().decode(d)};return{type:s,time:o,data:b}}else return{type:s,time:o,data:{bytes:d}}}default:break}return!1}write(...a){let s=a.length,o=this._rb.availableWrite,l=0,d=0;for(;d<s;){let p=a[d],b=this._encode(p),c=b.byteLength,f=0;if(o>=c)c===0?l++:f=this._rb.push(b);else break;o-=f,d++}return d-l}read(){if(this._rb.empty)return[];let a=[],s=this._rb.availableRead,o=0;for(;s>0;){o=this._rb.pop(this._eventSizeArray),s-=o;let l=this._eventSizeView.getUint32(0),d=new Uint8Array(this._eventBytes,0,l-4);o=this._rb.pop(d),s-=o;let p=this._decode();p&&a.push(p)}return a}setParameterIds(a){this._encodeParameterId={},this._decodeParameterId={},a.forEach(s=>{let o=-1;s in this._parameterCodes?o=this._parameterCodes[s]:(o=this._generateParameterCode(),this._parameterCodes[s]=o),this._encodeParameterId[s]=o,this._decodeParameterId[o]=s})}_generateParameterCode(){if(this._parameterCode>65535)throw Error("Too many parameters have been registered!");return this._parameterCode++}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamEventRingBuffer||(i.WamEventRingBuffer=n)}return n},ea=Aa,Ca=(e,r,...n)=>{let i=`(${r.toString()})(${n.map(s=>JSON.stringify(s)).join(", ")});`,a=URL.createObjectURL(new Blob([i],{type:"text/javascript"}));return e.addModule(a)},Be=Ca,Ra=e=>{let r=globalThis;class n{constructor(a){this.info=a,this._value=a.defaultValue}set value(a){this._value=a}get value(){return this._value}set normalizedValue(a){this.value=this.info.denormalize(a)}get normalizedValue(){return this.info.normalize(this.value)}}if(r.AudioWorkletProcessor){let i=r.webAudioModules.getModuleScope(e);i.WamParameter||(i.WamParameter=n)}return n},La=Ra,Da=e=>{let r=globalThis,n=(d,p)=>p===0?d:d**1.5**-p,i=(d,p)=>p===0?d:d**1.5**p,a=(d,p,b,c=0)=>n(p===0&&b===1?d:(d-p)/(b-p)||0,c),s=(d,p,b,c=0)=>p===0&&b===1?i(d,c):i(d,c)*(b-p)+p,o=(d,p,b)=>d>=p&&d<=b;class l{constructor(p,b={}){let{type:c,label:f,defaultValue:v,minValue:k,maxValue:m,discreteStep:x,exponent:h,choices:u,units:y}=b;c===void 0&&(c="float"),f===void 0&&(f=""),v===void 0&&(v=0),u===void 0&&(u=[]),c==="boolean"||c==="choice"?(x=1,k=0,u.length?m=u.length-1:m=1):(k===void 0&&(k=0),m===void 0&&(m=1),x===void 0&&(x=0),h===void 0&&(h=0),y===void 0&&(y=""));let S=`Param config error | ${p}: `;if(k>=m)throw Error(S.concat("minValue must be less than maxValue"));if(!o(v,k,m))throw Error(S.concat("defaultValue out of range"));if(x%1||x<0)throw Error(S.concat("discreteStep must be a non-negative integer"));if(x>0&&(k%1||m%1||v%1))throw Error(S.concat("non-zero discreteStep requires integer minValue, maxValue, and defaultValue"));if(c==="choice"&&!u.length)throw Error(S.concat("choice type parameter requires list of strings in choices"));this.id=p,this.label=f,this.type=c,this.defaultValue=v,this.minValue=k,this.maxValue=m,this.discreteStep=x,this.exponent=h,this.choices=u,this.units=y}normalize(p){return a(p,this.minValue,this.maxValue,this.exponent)}denormalize(p){return s(p,this.minValue,this.maxValue,this.exponent)}valueString(p){return this.choices?this.choices[p]:this.units!==""?`${p} ${this.units}`:`${p}`}}if(r.AudioWorkletProcessor){let d=r.webAudioModules.getModuleScope(e);d.WamParameterInfo||(d.WamParameterInfo=l)}return l},Ta=Da,Fa=e=>{let r=globalThis,n=128,i="0_0";class a{static _tables;static _tableReferences;constructor(o,l,d=0){a._tables||(a._tables={nullTableKey:new Float32Array(0)},a._tableReferences={nullTableKey:[]}),this.info=o,this.values=new Float32Array(n),this._tableKey=i,this._table=a._tables[this._tableKey],this._skew=2;let{discreteStep:p}=o;this._discrete=!!p,this._N=this._discrete?0:l,this._n=0,this._startValue=o.defaultValue,this._endValue=o.defaultValue,this._currentValue=o.defaultValue,this._deltaValue=0,this._inverted=!1,this._changed=!0,this._filled=0,this._discrete?this._skew=0:this.setSkew(d),this.setStartValue(this._startValue)}_removeTableReference(o){if(o===i)return;let{id:l}=this.info,d=a._tableReferences[o];if(d){let p=d.indexOf(l);p!==-1&&d.splice(p,1),d.length===0&&(delete a._tables[o],delete a._tableReferences[o])}}setSkew(o){if(this._skew===o||this._discrete)return;if(o<-1||o>1)throw Error("skew must be in range [-1.0, 1.0]");let l=[this._N,o].join("_"),d=this._tableKey,{id:p}=this.info;if(l!==d){if(a._tables[l]){let b=a._tableReferences[l];b?b.push(p):a._tableReferences[l]=[p]}else{let b=Math.abs(o);b=Math.pow(3-b,b*(b+2));let c=b===1,f=this._N,v=new Float32Array(f+1);if(c)for(let k=0;k<=f;++k)v[k]=k/f;else for(let k=0;k<=f;++k)v[k]=(k/f)**b;a._tables[l]=v,a._tableReferences[l]=[p]}this._removeTableReference(d),this._skew=o,this._tableKey=l,this._table=a._tables[this._tableKey]}}setStartValue(o,l=!0){this._n=this._N,this._startValue=o,this._endValue=o,this._currentValue=o,this._deltaValue=0,this._inverted=!1,l?(this.values.fill(o),this._changed=!0,this._filled=this.values.length):(this._changed=!1,this._filled=0)}setEndValue(o){o!==this._endValue&&(this._n=0,this._startValue=this._currentValue,this._endValue=o,this._deltaValue=this._endValue-this._startValue,this._inverted=this._deltaValue>0&&this._skew>=0||this._deltaValue<=0&&this._skew<0,this._changed=!1,this._filled=0)}process(o,l){if(this.done)return;let d=l-o,p=0,b=this._N-this._n;if(this._discrete||!b)p=d;else{if(b<d&&(p=Math.min(d-b,n),l-=p),l>o)if(this._inverted)for(let c=o;c<l;++c){let f=1-this._table[this._N-++this._n];this.values[c]=this._startValue+f*this._deltaValue}else for(let c=o;c<l;++c){let f=this._table[++this._n];this.values[c]=this._startValue+f*this._deltaValue}p>0&&(o=l,l+=p)}p>0&&(this.values.fill(this._endValue,o,l),this._filled+=p),this._currentValue=this.values[l-1],this._n===this._N&&(this._changed?this._filled>=this.values.length&&(this.setStartValue(this._endValue,!1),this._changed=!0,this._filled=this.values.length):this._changed=!0)}get done(){return this._changed&&this._filled===this.values.length}is(o){return this._endValue===o&&this.done}destroy(){this._removeTableReference(this._tableKey)}}if(r.AudioWorkletProcessor){let s=r.webAudioModules.getModuleScope(e);s.WamParameterInterpolator||(s.WamParameterInterpolator=a)}return a},Ia=Fa,Ba=e=>{let r=globalThis,{AudioWorkletProcessor:n,webAudioModules:i}=r,a=r.webAudioModules.getModuleScope(e),{RingBuffer:s,WamEventRingBuffer:o,WamParameter:l,WamParameterInterpolator:d}=a;class p extends n{constructor(c){super();let{groupId:f,moduleId:v,instanceId:k,useSab:m}=c.processorOptions;if(!v)throw Error("must provide moduleId argument in processorOptions!");if(!k)throw Error("must provide instanceId argument in processorOptions!");this.groupId=f,this.moduleId=v,this.instanceId=k,this._samplesPerQuantum=128,this._compensationDelay=0,this._parameterInfo={},this._parameterState={},this._parameterInterpolators={},this._eventQueue=[],this._pendingResponses={},this._useSab=!!m&&!!globalThis.SharedArrayBuffer,this._eventSabReady=!1,this._audioToMainEventSab=null,this._mainToAudioEventSab=null,this._eventWriter=null,this._eventReader=null,this._initialized=!1,this._destroyed=!1,this._eventQueueRequiresSort=!1,i.addWam(this),this.port.onmessage=this._onMessage.bind(this),this._useSab&&this._configureSab()}getCompensationDelay(){return this._compensationDelay}scheduleEvents(...c){let f=0;for(;f<c.length;)this._eventQueue.push({id:0,event:c[f]}),f++;this._eventQueueRequiresSort=this._eventQueue.length>1}emitEvents(...c){i.emitEvents(this,...c)}clearEvents(){this._eventQueue=[]}process(c,f,v){if(!this._initialized)return!0;if(this._destroyed)return!1;this._eventSabReady&&this.scheduleEvents(...this._eventReader.read());let k=this._getProcessingSlices(),m=0;for(;m<k.length;){let{range:x,events:h}=k[m],[u,y]=x,S=0;for(;S<h.length;)this._processEvent(h[S]),S++;this._interpolateParameterValues(u,y),this._process(u,y,c,f,v),m++}return!0}destroy(){this._destroyed=!0,this.port.close(),i.removeWam(this)}_generateWamParameterInfo(){return{}}_initialize(){this._parameterState={},this._parameterInterpolators={},this._parameterInfo=this._generateWamParameterInfo(),Object.keys(this._parameterInfo).forEach(c=>{let f=this._parameterInfo[c];this._parameterState[c]=new l(this._parameterInfo[c]),this._parameterInterpolators[c]=new d(f,256)})}_configureSab(){let f=Object.keys(this._parameterInfo);this._eventSabReady&&(this._eventWriter.setParameterIds(f),this._eventReader.setParameterIds(f)),this.port.postMessage({eventSab:{eventCapacity:1024,parameterIds:f}})}async _onMessage(c){if(c.data.request){let{id:f,request:v,content:k}=c.data,m={id:f,response:v},x=v.split("/"),h=x[0],u=x[1];if(m.content="error",h==="get")if(u==="parameterInfo"){let{parameterIds:y}=k;y.length||(y=Object.keys(this._parameterInfo));let S={},w=0;for(;w<y.length;){let E=y[w];S[E]=this._parameterInfo[E],w++}m.content=S}else if(u==="parameterValues"){let{normalized:y,parameterIds:S}=k;m.content=this._getParameterValues(y,S)}else u==="state"?m.content=this._getState():u==="compensationDelay"&&(m.content=this.getCompensationDelay());else if(h==="set"){if(u==="parameterValues"){let{parameterValues:y}=k;this._setParameterValues(y,!0),delete m.content}else if(u==="state"){let{state:y}=k;this._setState(y),delete m.content}}else if(h==="add"){if(u==="event"){let{event:y}=k;this._eventQueue.push({id:f,event:y}),this._eventQueueRequiresSort=this._eventQueue.length>1;return}}else if(h==="remove"){if(u==="events"){let y=this._eventQueue.map(S=>S.id);this.clearEvents(),m.content=y}}else if(h==="connect"){if(u==="events"){let{wamInstanceId:y,output:S}=k;this._connectEvents(y,S),delete m.content}}else if(h==="disconnect"){if(u==="events"){let{wamInstanceId:y,output:S}=k;this._disconnectEvents(y,S),delete m.content}}else if(h==="initialize"){if(u==="processor")this._initialize(),this._initialized=!0,delete m.content;else if(u==="eventSab"){let{mainToAudioEventSab:y,audioToMainEventSab:S}=k;this._audioToMainEventSab=S,this._mainToAudioEventSab=y;let w=Object.keys(this._parameterInfo);this._eventWriter=new o(s,this._audioToMainEventSab,w),this._eventReader=new o(s,this._mainToAudioEventSab,w),this._eventSabReady=!0,delete m.content}}this.port.postMessage(m)}else c.data.destroy&&this.destroy()}_onTransport(c){console.error("_onTransport not implemented!")}_onMidi(c){console.error("_onMidi not implemented!")}_onSysex(c){console.error("_onMidi not implemented!")}_onMpe(c){console.error("_onMpe not implemented!")}_onOsc(c){console.error("_onOsc not implemented!")}_setState(c){c.parameterValues&&this._setParameterValues(c.parameterValues,!1)}_getState(){return{parameterValues:this._getParameterValues(!1)}}_getParameterValues(c,f){let v={};(!f||!f.length)&&(f=Object.keys(this._parameterState));let k=0;for(;k<f.length;){let m=f[k],x=this._parameterState[m];v[m]={id:m,value:c?x.normalizedValue:x.value,normalized:c},k++}return v}_setParameterValues(c,f){let v=Object.keys(c),k=0;for(;k<v.length;)this._setParameterValue(c[v[k]],f),k++}_setParameterValue(c,f){let{id:v,value:k,normalized:m}=c,x=this._parameterState[v];if(!x)return;m?x.normalizedValue=k:x.value=k;let h=this._parameterInterpolators[v];f?h.setEndValue(x.value):h.setStartValue(x.value)}_interpolateParameterValues(c,f){let v=Object.keys(this._parameterInterpolators),k=0;for(;k<v.length;)this._parameterInterpolators[v[k]].process(c,f),k++}_connectEvents(c,f){i.connectEvents(this.groupId,this.instanceId,c,f)}_disconnectEvents(c,f){if(typeof c>"u"){i.disconnectEvents(this.groupId,this.instanceId);return}i.disconnectEvents(this.groupId,this.instanceId,c,f)}_getProcessingSlices(){let c="add/event",{currentTime:f,sampleRate:v}=r,k={};this._eventQueueRequiresSort&&(this._eventQueue.sort((y,S)=>y.event.time-S.event.time),this._eventQueueRequiresSort=!1);let m=0;for(;m<this._eventQueue.length;){let{id:y,event:S}=this._eventQueue[m],w=S.time-f,E=w>0?Math.round(w*v):0;if(E<this._samplesPerQuantum)k[E]?k[E].push(S):k[E]=[S],y?this.port.postMessage({id:y,response:c}):this._eventSabReady?this._eventWriter.write(S):this.port.postMessage({event:S}),this._eventQueue.shift(),m=-1;else break;m++}let x=[],h=Object.keys(k);h[0]!=="0"&&(h.unshift("0"),k[0]=[]);let u=h.length-1;for(m=0;m<h.length;){let y=h[m],S=parseInt(y),w=m<u?parseInt(h[m+1]):this._samplesPerQuantum;x.push({range:[S,w],events:k[y]}),m++}return x}_processEvent(c){switch(c.type){case"wam-automation":this._setParameterValue(c.data,!0);break;case"wam-transport":this._onTransport(c.data);break;case"wam-midi":this._onMidi(c.data);break;case"wam-sysex":this._onSysex(c.data);break;case"wam-mpe":this._onMpe(c.data);break;case"wam-osc":this._onOsc(c.data);break;default:break}}_process(c,f,v,k,m){console.error("_process not implemented!")}}return r.AudioWorkletProcessor&&(a.WamProcessor||(a.WamProcessor=p)),p},Va=Ba,St=Zt(),Pt=ea(),ta=class extends AudioWorkletNode{static async addModules(e,r){let{audioWorklet:n}=e;await Be(n,Zt,r),await Be(n,ea,r),await Be(n,Pa,r),await Be(n,La,r),await Be(n,Ta,r),await Be(n,Ia,r),await Be(n,Va,r)}constructor(e,r){let{audioContext:n,groupId:i,moduleId:a,instanceId:s}=e;r.processorOptions={groupId:i,moduleId:a,instanceId:s,...r.processorOptions},super(n,a,r),this.module=e,this._supportedEventTypes=new Set(["wam-automation","wam-transport","wam-midi","wam-sysex","wam-mpe","wam-osc"]),this._messageId=1,this._pendingResponses={},this._pendingEvents={},this._useSab=!1,this._eventSabReady=!1,this._destroyed=!1,this.port.onmessage=this._onMessage.bind(this)}get groupId(){return this.module.groupId}get moduleId(){return this.module.moduleId}get instanceId(){return this.module.instanceId}async getParameterInfo(...e){let r="get/parameterInfo",n=this._generateMessageId();return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:r,content:{parameterIds:e}})})}async getParameterValues(e,...r){let n="get/parameterValues",i=this._generateMessageId();return new Promise(a=>{this._pendingResponses[i]=a,this.port.postMessage({id:i,request:n,content:{normalized:e,parameterIds:r}})})}async setParameterValues(e){let r="set/parameterValues",n=this._generateMessageId();return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:r,content:{parameterValues:e}})})}async getState(){let e="get/state",r=this._generateMessageId();return new Promise(n=>{this._pendingResponses[r]=n,this.port.postMessage({id:r,request:e})})}async setState(e){let r="set/state",n=this._generateMessageId();return new Promise(i=>{this._pendingResponses[n]=i,this.port.postMessage({id:n,request:r,content:{state:e}})})}async getCompensationDelay(){let e="get/compensationDelay",r=this._generateMessageId();return new Promise(n=>{this._pendingResponses[r]=n,this.port.postMessage({id:r,request:e})})}addEventListener(e,r,n){this._supportedEventTypes.has(e)&&super.addEventListener(e,r,n)}removeEventListener(e,r,n){this._supportedEventTypes.has(e)&&super.removeEventListener(e,r,n)}scheduleEvents(...e){let r=0,n=e.length;for(this._eventSabReady&&(r=this._eventWriter.write(...e));r<n;){let i=e[r],a="add/event",s=this._generateMessageId(),o=!1;new Promise((l,d)=>{this._pendingResponses[s]=l,this._pendingEvents[s]=()=>{o||d()},this.port.postMessage({id:s,request:a,content:{event:i}})}).then(l=>{o=!0,delete this._pendingEvents[s],this._onEvent(i)}).catch(l=>{delete this._pendingResponses[s]}),r++}}async clearEvents(){let e="remove/events",r=this._generateMessageId();if(Object.keys(this._pendingEvents).length)return new Promise(i=>{this._pendingResponses[r]=i,this.port.postMessage({id:r,request:e})}).then(i=>{i.forEach(a=>{this._pendingEvents[a](),delete this._pendingEvents[a]})})}connectEvents(e,r){let n="connect/events",i=this._generateMessageId();new Promise((a,s)=>{this._pendingResponses[i]=a,this.port.postMessage({id:i,request:n,content:{wamInstanceId:e,output:r}})})}disconnectEvents(e,r){let n="disconnect/events",i=this._generateMessageId();new Promise((a,s)=>{this._pendingResponses[i]=a,this.port.postMessage({id:i,request:n,content:{wamInstanceId:e,output:r}})})}destroy(){this._audioToMainInterval&&clearInterval(this._audioToMainInterval),this.port.postMessage({destroy:!0}),this.port.close(),this.disconnect(),this._destroyed=!0}_generateMessageId(){return this._messageId++}async _initialize(){let e="initialize/processor",r=this._generateMessageId();return new Promise(n=>{this._pendingResponses[r]=n,this.port.postMessage({id:r,request:e})})}_onMessage(e){let{data:r}=e,{response:n,event:i,eventSab:a}=r;if(n){let{id:s,content:o}=r,l=this._pendingResponses[s];l&&(delete this._pendingResponses[s],l(o))}else if(a){this._useSab=!0;let{eventCapacity:s,parameterIds:o}=a;if(this._eventSabReady){this._eventWriter.setParameterIds(o),this._eventReader.setParameterIds(o);return}this._mainToAudioEventSab=Pt.getStorageForEventCapacity(St,s),this._audioToMainEventSab=Pt.getStorageForEventCapacity(St,s),this._eventWriter=new Pt(St,this._mainToAudioEventSab,o),this._eventReader=new Pt(St,this._audioToMainEventSab,o);let l="initialize/eventSab",d=this._generateMessageId();new Promise((p,b)=>{this._pendingResponses[d]=p,this.port.postMessage({id:d,request:l,content:{mainToAudioEventSab:this._mainToAudioEventSab,audioToMainEventSab:this._audioToMainEventSab}})}).then(p=>{this._eventSabReady=!0,this._audioToMainInterval=setInterval(()=>{this._eventReader.read().forEach(c=>{this._onEvent(c)})},100)})}else i&&this._onEvent(i)}_onEvent(e){let{type:r}=e;this.dispatchEvent(new CustomEvent(r,{bubbles:!0,detail:e}))}};var re=e=>Math.max(0,Math.min(1,e)),be=(e,r,n)=>e<r?r:e>n?n:e;function Je(e,r){if(typeof document>"u")return null;let n=document.getElementById(e);return n||(n=document.createElement("style"),n.id=e,n.textContent=r,(document.head||document.documentElement).appendChild(n)),n}function $e(e,r){if(!Number.isFinite(r))return 0;let n=Number.isFinite(e.exponent)?Number(e.exponent):0,i=Number.isFinite(e.minValue)?Number(e.minValue):0,a=Number.isFinite(e.maxValue)?Number(e.maxValue):1,s=l=>n===0?l:Math.pow(l,Math.pow(1.5,-n));if(i===0&&a===1)return re(s(r));let o=(r-i)/(a-i||1);return re(s(Number.isFinite(o)?o:0))}function At(e,r){let n=re(r),i=Number.isFinite(e.exponent)?Number(e.exponent):0,a=Number.isFinite(e.minValue)?Number(e.minValue):0,s=Number.isFinite(e.maxValue)?Number(e.maxValue):1,o=b=>i===0?b:Math.pow(b,Math.pow(1.5,i)),l=a===0&&s===1?o(n):o(n)*(s-a)+a,d=Number.isFinite(e.discreteStep)&&Number(e.discreteStep)>0?Number(e.discreteStep):0,p=l;return d>0&&(p=a+Math.round((l-a)/d)*d),be(p,a,s)}function aa(e,r){if(typeof e.format=="function")return e.format(r);if(e.type==="boolean")return r>=.5?"On":"Off";if(Array.isArray(e.choices)&&e.choices.length>0){let d=Number.isFinite(e.minValue)?Number(e.minValue):0;return e.choices[Math.round(r-d)]??String(Math.round(r))}let n=Number.isFinite(e.minValue)?Number(e.minValue):0,a=(Number.isFinite(e.maxValue)?Number(e.maxValue):1)-n,s=Math.abs(r),o=2;a>=500?o=0:a>=20||s>=100?o=1:a>=1?o=2:o=3;let l=r.toFixed(o);return l.includes(".")&&(l=l.replace(/0+$/,"").replace(/\.$/,"")),e.units?`${l} ${e.units}`:l}function da(e,r,n){!e||typeof e.setParameterValues!="function"||!r||Promise.resolve(e.setParameterValues({[r]:{id:r,value:n,normalized:!1}})).catch(()=>{})}function Tt(e){let r=document.createElement("span");return r.textContent=e,r}var yt=`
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
`,ra={obsidian:["#6A737C","#3A4148","#15181A"],black:["#565E66","#2C3237","#0C0E10"],bakelite:["#FFB259","#C96A00","#4A2A04"],aluminum:["#F2F5F7","#C9D0D6","#7B868E"],red:["#FF9A8E","#FF4D3D","#7A1A12"],blue:["#B8E4FF","#3D9AD9","#143A5A"],green:["#B8F7CF","#4ADE80","#145A32"],navy:["#8E9AA6","#3A4652","#131A21"],cream:["#FFFFFF","#E3E8EC","#98A2AA"]},ut="#FF8800",ua="#FFB259",Lt="#4ADE80";function dt(e,r,n,i){let a=(i-90)*Math.PI/180;return{x:e+Math.cos(a)*n,y:r+Math.sin(a)*n}}function ga(e,r,n,i,a){let s=dt(e,r,n,i),o=dt(e,r,n,a),l=Math.abs(a-i)>180?1:0;return`M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${n} ${n} 0 ${l} 1 ${o.x.toFixed(2)} ${o.y.toFixed(2)}`}function Na(e,r,n,i,a=0){let s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 100 100"),s.setAttribute("class","pp-wgk-knob-svg"),s.setAttribute("aria-hidden","true");let o=ra[e]||ra.obsidian,l=-135+re(a)*270,d=dt(50,50,39.6,l),p=dt(50,50,45.2,l),b=[];for(let c=0;c<=12;c++){let f=-135+270*c/12,v=c%2===0,k=dt(50,50,v?45.5:46.2,f),m=dt(50,50,v?49:48.2,f);b.push(`<line x1="${k.x.toFixed(2)}" y1="${k.y.toFixed(2)}" x2="${m.x.toFixed(2)}" y2="${m.y.toFixed(2)}" stroke="rgba(210,218,224,${v?.7:.36})" stroke-width="${v?1.5:1}" stroke-linecap="round"/>`)}return s.innerHTML=`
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
        <stop offset="0%" stop-color="${ut}"/>
        <stop offset="62%" stop-color="${ua}"/>
        <stop offset="100%" stop-color="${Lt}"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="41.5" fill="rgba(10,12,14,0.45)" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"/>
    <g>${b.join("")}</g>
    <path d="${ga(50,50,41.5,-135,135)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-linecap="round"/>
    <path class="pp-wgk-knob-arc-glow" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="5.2" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.6"/>
    <path class="pp-wgk-knob-arc" d="" fill="none" stroke="url(#wgk-arc-${i})" stroke-width="2.8" stroke-linecap="round"/>
    <line class="pp-wgk-knob-default" x1="${d.x.toFixed(2)}" y1="${d.y.toFixed(2)}" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}" stroke="${Lt}" stroke-width="2.1" stroke-linecap="round" filter="url(#wgk-glow-${i})" opacity="0.95"/>
    <circle cx="50" cy="50" r="29" fill="rgba(8,10,12,0.65)"/>
    <circle cx="50" cy="50" r="27.5" fill="url(#wgk-body-${i})" stroke="#0B0D0E" stroke-width="1.2"/>
    <path d="M 27 50 A 23 23 0 0 1 50 27 A 23 23 0 0 1 73 50 A 23 23 0 0 0 50 38 A 23 23 0 0 0 27 50 Z" fill="rgba(255,255,255,0.16)"/>
    <circle cx="50" cy="50" r="27.5" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>
    <circle cx="50" cy="50" r="20.5" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="0.8"/>
    <g class="pp-wgk-knob-pointer" transform="rotate(-135 50 50)">
      <line x1="50" y1="25.5" x2="50" y2="36.5" stroke="${n}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="50" cy="24.2" r="2.2" fill="${Lt}"/>
    </g>
  `,s}var Oa="riffbox-studio",Wa=3,Ft="kv",Ct=null;function fa(){return Ct||(Ct=new Promise(e=>{if(typeof indexedDB>"u"){e(null);return}let r=!1,n=i=>{r||(r=!0,e(i))};try{let i=indexedDB.open(Oa,Wa);i.onupgradeneeded=()=>{let a=i.result;a.objectStoreNames.contains("kv")||a.createObjectStore("kv"),a.objectStoreNames.contains("covers")||a.createObjectStore("covers"),a.objectStoreNames.contains("audioBlobs")||a.createObjectStore("audioBlobs"),a.objectStoreNames.contains("downloadedWams")||a.createObjectStore("downloadedWams")},i.onsuccess=()=>n(i.result),i.onerror=()=>n(null),i.onblocked=()=>n(null),window.setTimeout(()=>n(null),3e3)}catch{n(null)}}),Ct)}function Kt(e){return`pluginUserPresets:${e}`}function ha(e){let r={};if(!e||typeof e!="object"||Array.isArray(e))return r;for(let[n,i]of Object.entries(e)){let a=Number(i);n&&Number.isFinite(a)&&(r[n]=a)}return r}function ma(e){if(!Array.isArray(e))return[];let r=[],n=new Set;for(let i=0;i<e.length;i++){let a=e[i];if(!a||typeof a!="object")continue;let s=a,o=typeof s.name=="string"?s.name.trim().slice(0,32):"";if(!o)continue;let l=typeof s.id=="string"&&s.id?s.id:`p${i}`,d=l,p=1;for(;n.has(d);)p+=1,d=`${l}-${p}`;n.add(d);let b=Number.isFinite(Number(s.createdAt))?Number(s.createdAt):Date.now();r.push({id:d,name:o,createdAt:b,values:ha(s.values)})}return r}function ba(e){return`riffbox:${Kt(e)}`}function Ht(e){try{let r=window.localStorage.getItem(ba(e));return r?ma(JSON.parse(r)):[]}catch{return[]}}function Rt(e,r){try{return window.localStorage.setItem(ba(e),JSON.stringify(r)),!0}catch{return!1}}async function $a(e){let r=await fa();return r?new Promise(n=>{try{let i=r.transaction(Ft,"readonly").objectStore(Ft).get(Kt(e));i.onsuccess=()=>n(ma(i.result)),i.onerror=()=>n(Ht(e))}catch{n(Ht(e))}}):Ht(e)}async function za(e,r){let n=await fa();return n?new Promise(i=>{try{let a=n.transaction(Ft,"readwrite");a.objectStore(Ft).put(JSON.parse(JSON.stringify(r)),Kt(e)),a.oncomplete=()=>i(!0),a.onerror=()=>i(Rt(e,r)),a.onabort=()=>i(Rt(e,r))}catch{i(Rt(e,r))}}):Rt(e,r)}var na=new WeakMap,xt=null,sa=0;function Ha(e){if(!e||typeof e!="object"&&typeof e!="function")return null;let r=xt;return r&&!r.node?(r.node=e,na.set(e,r),xt=null,r):na.get(e)??null}function wa(e,r){if(!e)return;let n=Ha(e);n&&n.addControl(r)}function Ua(e){let r=[],n=new Set;for(let i of e??[]){if(!i||typeof i.name!="string")continue;let a=i.name.trim().slice(0,40)||"Preset",s=a.toLowerCase();n.has(s)||(n.add(s),r.push({name:a,values:ha(i.values)}))}return!n.has("init")&&!n.has("default")&&r.unshift({name:"Init",values:{}}),r}function Ga(e,r,n){let i=(n.presetId||n.title||"plugin").trim()||"plugin";e.dataset.ppPluginId=i;let a=Ua(n.presets),s=[],o=[],l="__custom",d=!1,p=!1,b="",c=document.createElement("div");c.className="pp-wgk-presetbar",c.setAttribute("role","group"),c.setAttribute("aria-label","Plugin presets");let f=document.createElement("button");f.type="button",f.className="pp-wgk-preset-arrow pp-wgk-preset-prev",f.textContent="\u25C0",f.title="Previous preset",f.setAttribute("aria-label","Previous preset");let v=document.createElement("button");v.type="button",v.className="pp-wgk-preset-arrow pp-wgk-preset-next",v.textContent="\u25B6",v.title="Next preset",v.setAttribute("aria-label","Next preset");let k=document.createElement("span");k.className="pp-wgk-preset-pick";let m=document.createElement("select");m.className="pp-wgk-preset-select",m.setAttribute("aria-label","Preset"),m.title="Choose a factory or user preset",k.appendChild(m);let x=document.createElement("button");x.type="button",x.className="pp-wgk-preset-save",x.textContent="+ Save",x.title="Save the current knob positions as a custom preset",x.setAttribute("aria-label","Save current settings as a custom preset"),c.append(f,k,v,x);let h=document.createElement("form");h.className="pp-wgk-preset-form",h.hidden=!0;let u=document.createElement("input");u.type="text",u.className="pp-wgk-preset-input",u.maxLength=32,u.placeholder="Preset name",u.setAttribute("aria-label","New preset name"),u.autocomplete="off",u.spellcheck=!1;let y=document.createElement("button");y.type="submit",y.className="pp-wgk-preset-confirm",y.textContent="Save";let S=document.createElement("button");S.type="button",S.className="pp-wgk-preset-cancel",S.textContent="Cancel",h.append(u,y,S),r.append(c,h);let w=()=>[...a.map((L,C)=>({key:`f:${C}`,kind:"factory",name:L.name,values:L.values})),...s.map(L=>({key:`u:${L.id}`,kind:"user",name:L.name,values:L.values}))],E=()=>{let L=new Set,C=[];for(let I of o)L.has(I.paramId)||(L.add(I.paramId),C.push(I));return C},T=()=>{let L={};for(let C of E()){let I=C.getValue();Number.isFinite(I)&&(L[C.paramId]=I)}return L},$=(L,C)=>Object.prototype.hasOwnProperty.call(L,C.paramId)&&Number.isFinite(L[C.paramId])?L[C.paramId]:C.defaultValue,A=L=>{let C=E();if(C.length===0)return!1;for(let I of C){let G=I.getValue(),U=$(L.values,I);if(!Number.isFinite(G)||Math.abs(G-U)>Math.max(1e-4,Math.abs(U)*5e-4))return!1}return!0},O=()=>{let L=JSON.stringify([a.map(C=>C.name),s.map(C=>[C.id,C.name])]);if(L!==b){b=L,m.innerHTML="";let C=document.createElement("option");C.value="__custom",C.textContent="Custom",C.disabled=!0,m.appendChild(C);let I=document.createElement("optgroup");I.label="Factory Presets",a.forEach((U,z)=>{let Ze=document.createElement("option");Ze.value=`f:${z}`,Ze.textContent=U.name,I.appendChild(Ze)}),m.appendChild(I);let G=document.createElement("optgroup");if(G.label="User Saved Presets",s.length===0){let U=document.createElement("option");U.value="__none",U.textContent="No saved presets yet",U.disabled=!0,G.appendChild(U)}else s.forEach(U=>{let z=document.createElement("option");z.value=`u:${U.id}`,z.textContent=U.name,G.appendChild(z)});m.appendChild(G)}m.value=l,m.value!==l&&(m.value="__custom")},ne=()=>{if(p||d)return;let C=w().find(I=>A(I));l=C?C.key:"__custom",O()},D=(L,C,I)=>{try{e.dispatchEvent(new CustomEvent("pp-wgk-preset",{bubbles:!0,composed:!0,detail:{pluginId:i,presetName:L,presetKind:C,values:{...I}}}))}catch{}},N=L=>{p=!0;try{let C=new Map;for(let I of E())C.set(I.paramId,$(L.values,I));for(let I of o){let G=C.get(I.paramId);if(G!==void 0)try{I.apply(G)}catch{}}}finally{p=!1}l=L.key,O(),D(L.name,L.kind,T())},K=L=>{let C=w();if(C.length===0)return;let I=C.findIndex(z=>z.key===l),G=I<0?L>0?0:C.length-1:(I+L+C.length)%C.length;N(C[G]);let U=m.value;m.value=U};f.addEventListener("click",()=>K(-1)),v.addEventListener("click",()=>K(1)),m.addEventListener("change",()=>{let L=w().find(C=>C.key===m.value);L?N(L):O()});let he="",we=()=>{let L=w().find(I=>I.key===l),C=`My Preset ${s.length+1}`;L&&L.name.toLowerCase()!=="init"&&(C=`${L.name} Custom`),s.some(I=>I.name.toLowerCase()===C.toLowerCase())&&(C=`My Preset ${s.length+1}`),he=C,u.value=C,h.hidden=!1,window.setTimeout(()=>{try{u.focus({preventScroll:!0}),u.select()}catch{}},0)},Se=()=>{h.hidden=!0},Xe=(L,C)=>{x.textContent=L,x.dataset.state=C?"saved":"error",window.setTimeout(()=>{d||(x.textContent="+ Save",delete x.dataset.state)},1300)},Ve=async()=>{let L=u.value.trim().slice(0,32)||he||`My Preset ${s.length+1}`,C=T(),I=s.find(z=>z.name.toLowerCase()===L.toLowerCase()),G="";if(I)I.values=C,I.createdAt=Date.now(),G=`u:${I.id}`;else{sa+=1;let z=`p${Date.now().toString(36)}${sa.toString(36)}`;s.push({id:z,name:L,values:C,createdAt:Date.now()}),G=`u:${z}`}let U=await za(i,s);d||(Se(),l=G,O(),Xe(U?"Saved":"Save failed",U),D(L,"user",C))};x.addEventListener("click",()=>{if(!h.hidden){Se();return}we()}),S.addEventListener("click",()=>{Se();try{x.focus({preventScroll:!0})}catch{}}),u.addEventListener("keydown",L=>{L.key==="Escape"&&(L.preventDefault(),Se())}),h.addEventListener("submit",L=>{L.preventDefault(),Ve()});let ke=()=>{window.setTimeout(ne,0)};e.addEventListener("pointerup",ke),e.addEventListener("keyup",ke),e.addEventListener("wheel",()=>window.setTimeout(ne,30),{passive:!0});let Le={node:null,element:c,addControl:L=>{o.push(L)}};return xt=Le,O(),(async()=>{let L=await $a(i);if(d)return;s=L;let C=w();l.startsWith("u:")&&!C.some(I=>I.key===l)&&(l="__custom"),O(),ne()})(),{element:c,destroy:()=>{d=!0,xt===Le&&(xt=null),e.removeEventListener("pointerup",ke),e.removeEventListener("keyup",ke)}}}function va(e){Je("pp-wgk-base",yt);let r=document.createElement("div");if(r.className=`pp-wgk pp-wgk--${e.variant||"obsidian"}${e.borderless?" pp-wgk--borderless":""}`,e.accent&&r.style.setProperty("--wgk-accent",e.accent),e.screws!==!1&&!e.borderless)for(let b of["tl","tr","bl","br"]){let c=document.createElement("span");c.className=`pp-wgk-screw pp-wgk-screw--${b}`,r.appendChild(c)}let n=document.createElement("div");n.className="pp-wgk-head";let i=document.createElement("div");if(i.className="pp-wgk-title-wrap",e.title){let b=document.createElement("span");b.className="pp-wgk-kicker",b.textContent=e.brand||"PocketProd \xB7 WAM 2.0",i.appendChild(b)}let a=document.createElement("span");a.className="pp-wgk-title";let s=document.createElement("span");s.className="pp-wgk-title-dot";let o=document.createElement("span");if(o.textContent=e.title,o.style.minWidth="0",o.style.overflow="hidden",o.style.textOverflow="ellipsis",a.append(s,o),i.appendChild(a),n.appendChild(i),e.subtitle){let b=Tt(e.subtitle);b.className="pp-wgk-subtitle",n.appendChild(b)}let l=Ga(r,n,e);r.appendChild(n);let d=null;e.tagline&&(d=document.createElement("div"),d.className="pp-wgk-tagline",d.textContent=e.tagline,r.appendChild(d));let p=document.createElement("div");return p.className="pp-wgk-body",r.appendChild(p),{root:r,body:p,header:n,titleEl:a,taglineEl:d,presetBar:l.element}}function Me(e=2,r={}){Je("pp-wgk-base",yt);let n=document.createElement("div");return n.className="pp-wgk-grid",n.style.setProperty("--wgk-cols",String(e)),r.gap&&n.style.setProperty("--wgk-gap",r.gap),r.narrowCols&&(n.dataset.narrow="true",n.style.setProperty("--wgk-narrow",String(r.narrowCols))),n}function It(e){Je("pp-wgk-base",yt);let r=document.createElement("div");return r.className="pp-wgk-section",r.textContent=e,r}var Ut=0;function qa(e,r,n){e.dataset.paramId=r,e.addEventListener("pp-wgk-host-set",i=>{let a=i.detail?.value;typeof a=="number"&&Number.isFinite(a)&&n(a)})}function ja(e,r,n){try{e.dispatchEvent(new CustomEvent("pp-wgk-input",{bubbles:!0,composed:!0,detail:{paramId:r,value:n}}))}catch{}}function xa(e,r,n,i={}){Je("pp-wgk-base",yt),Ut+=1;let a={...r||{},id:r&&typeof r.id=="string"&&r.id||`param-${Ut}`,minValue:Number.isFinite(r?.minValue)?r?.minValue:0,maxValue:Number.isFinite(r?.maxValue)?r?.maxValue:1,defaultValue:Number.isFinite(r?.defaultValue)?r?.defaultValue:0};i.label&&(a.label=i.label),i.format&&(a.format=i.format);let s=i.accent||ut,o=i.size||70,l=i.cap||"obsidian",d=i.pointerColor||(l==="aluminum"||l==="cream"?"#1b2028":ua),p=a.label||a.id,b=document.createElement("div");if(b.className="pp-wgk-knob",b.style.setProperty("--wgk-knob-size",`${o}px`),b.style.setProperty("--wgk-accent",s),i.showLabel!==!1){let D=Tt(p.toUpperCase());D.className="pp-wgk-knob-label",D.title=p,b.appendChild(D)}let c=document.createElement("div");c.className="pp-wgk-knob-stage",c.tabIndex=0,c.setAttribute("role","slider"),c.setAttribute("aria-label",p);let f=$e(a,Number.isFinite(Number(a.defaultValue))?Number(a.defaultValue):0),v=Na(l,s,d,Ut,f);c.appendChild(v),b.appendChild(c);let k=null;i.showValue!==!1&&(k=Tt(""),k.className="pp-wgk-knob-value",b.appendChild(k));let m=v.querySelector(".pp-wgk-knob-arc"),x=v.querySelector(".pp-wgk-knob-arc-glow"),h=v.querySelector(".pp-wgk-knob-pointer"),u=document.createElement("span");u.className="pp-wgk-knob-aura",u.setAttribute("aria-hidden","true"),c.insertBefore(u,v),e&&er(e,b,c,x,m,s);let y=Number(a.minValue),S=Number(a.maxValue),w=Number(a.defaultValue),E=At(a,$e(a,Number.isFinite(n)?n:w)),T=()=>{let D=$e(a,E),N=-135+D*270;if(m&&x)if(D>.004){let K=ga(50,50,41.5,-135,N);m.setAttribute("d",K),x.setAttribute("d",K),m.style.opacity="1",x.style.opacity="0.7"}else m.setAttribute("d",""),x.setAttribute("d","");h&&h.setAttribute("transform",`rotate(${N.toFixed(2)} 50 50)`),k&&(k.textContent=aa(a,E)),c.setAttribute("aria-valuemin",String(y)),c.setAttribute("aria-valuemax",String(S)),c.setAttribute("aria-valuenow",String(E)),c.setAttribute("aria-valuetext",aa(a,E))},$=(D,N=!1)=>{if(!Number.isFinite(D))return;let K=At(a,$e(a,D));if(!N&&Math.abs(K-E)<1e-12){T();return}E=K,T(),N&&(i.onInput?i.onInput(E):da(e,a.id,E),ja(b,a.id,E))},A=(D,N=!1)=>$(At(a,re(D)),N),O=null;c.addEventListener("pointerdown",D=>{if(!(D.button!==void 0&&D.button!==0)){O={pointerId:D.pointerId,startY:D.clientY,startNorm:$e(a,E)};try{c.setPointerCapture(D.pointerId)}catch{}c.style.cursor="grabbing",c.focus({preventScroll:!0}),D.preventDefault()}}),c.addEventListener("pointermove",D=>{if(!O||O.pointerId!==D.pointerId)return;let N=D.shiftKey?480:150;A(O.startNorm+(O.startY-D.clientY)/N,!0)});let ne=D=>{!O||D&&O.pointerId!==D.pointerId||(O=null,c.style.cursor="ns-resize")};return c.addEventListener("pointerup",ne),c.addEventListener("pointercancel",ne),c.addEventListener("lostpointercapture",ne),c.addEventListener("wheel",D=>{D.preventDefault();let N=$e(a,E),K=(D.deltaY<0?1:-1)*(D.shiftKey?.008:.025);A(N+K,!0)},{passive:!1}),c.addEventListener("dblclick",()=>$(w,!0)),c.addEventListener("keydown",D=>{let N=$e(a,E);if(D.key==="ArrowUp"||D.key==="ArrowRight")N+=D.shiftKey?.1:.02;else if(D.key==="ArrowDown"||D.key==="ArrowLeft")N-=D.shiftKey?.1:.02;else if(D.key==="PageUp")N+=.1;else if(D.key==="PageDown")N-=.1;else if(D.key==="Home")N=0;else if(D.key==="End")N=1;else return;D.preventDefault(),A(N,!0)}),e&&wa(e,{paramId:a.id,getValue:()=>E,apply:D=>$(D,!0),defaultValue:w}),qa(b,a.id,D=>$(D,!1)),T(),{el:b,info:a,getValue:()=>E,setValue:$,setFromCode:D=>{Number.isFinite(D)&&(E=At(a,$e(a,D)),T())}}}function Bt(e,r,n={}){Je("pp-wgk-base",yt);let i=n.accent||ut,a=document.createElement("div");a.className=`pp-wgk-btns pp-wgk-btns--${n.variant||"segment"}`,a.style.setProperty("--wgk-accent",i);let s=Math.max(1,n.columns||e.length||1);a.style.setProperty("--wgk-btn-cols",String(s)),n.ariaLabel&&a.setAttribute("role","group"),n.ariaLabel&&a.setAttribute("aria-label",n.ariaLabel);let o=[],l=be(Math.round(r),0,Math.max(0,e.length-1)),d=be(Math.round(n.defaultIndex??r),0,Math.max(0,e.length-1)),p=()=>{o.forEach((c,f)=>{let v=f===l;c.setAttribute("aria-pressed",String(v)),c.style.borderColor=v?i:"",c.style.background=v?n.variant==="push"?"":`color-mix(in srgb, ${i} 24%, rgba(12,16,22,0.78))`:"",c.style.color=v?n.variant==="push"?"":"#ffffff":"",c.style.boxShadow=v&&n.variant!=="push"?`0 0 12px color-mix(in srgb, ${i} 36%, transparent), inset 0 1px 0 rgba(255,255,255,0.22)`:""})};e.forEach((c,f)=>{let v=document.createElement("button");v.type="button",v.className="pp-wgk-btn",v.title=c,v.setAttribute("aria-label",c);let k=Tt(c);k.style.display="block",k.style.overflow="hidden",k.style.textOverflow="ellipsis",k.style.whiteSpace="nowrap",v.appendChild(k),v.addEventListener("click",()=>{l!==f&&(l=f,p(),n.onChange&&n.onChange(l))}),o.push(v),a.appendChild(v)});let b=(c,f=!1)=>{let v=be(Math.round(c),0,Math.max(0,e.length-1));if(v===l){p();return}l=v,p(),f&&n.onChange&&n.onChange(l)};if(n.node&&n.paramId){let c=n.paramId;wa(n.node,{paramId:c,getValue:()=>l,apply:f=>{let v=be(Math.round(f),0,Math.max(0,e.length-1));b(v,!0),da(n.node,c,v)},defaultValue:d})}return p(),{el:a,getIndex:()=>l,setIndex:b}}var Qe=32,xe=64,oa=new WeakMap;function Ka(){return typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now()}function ia(e,r=0,n=1){let i=Number(e);return Number.isFinite(i)?be(i,r,n):r}function la(e){let r={level:0,rms:0,peak:0,transient:0,spring:0,kick:0,bass:0,mid:0,high:0,spectrum:new Float32Array(Qe),wave:new Float32Array(xe),active:!1,analyser:null,time:0};return{node:e,state:r,analyser:null,freq:null,timeBytes:null,timeFloat:null,triedAnalyser:!1,lastSample:0,prevPeak:0,slowLevel:0,spring:0,springVel:0,kick:0,lastKick:0,meterLevel:0,meterPeak:0,meterAt:0,rawWave:[]}}function Ya(e){if(e.triedAnalyser)return;e.triedAnalyser=!0;let r=e.node,n=null;try{if(r&&typeof r.getAnalyser=="function"){let i=r.getAnalyser();i&&typeof i.getByteFrequencyData=="function"&&(n=i)}}catch{}if(!n)try{let i=r&&r.context;if(i&&typeof i.createAnalyser=="function"&&typeof r.connect=="function"){let a=i.createAnalyser();a.fftSize=512,a.smoothingTimeConstant=.78,a.minDecibels=-92,a.maxDecibels=-8,r.connect(a),n=a}}catch{n=null}if(n){e.analyser=n;try{e.freq=new Uint8Array(n.frequencyBinCount),e.timeBytes=new Uint8Array(n.fftSize),e.timeFloat=new Float32Array(n.fftSize)}catch{e.analyser=null}}}function Qa(e,r){if(r-e.meterAt<30)return;e.meterAt=r;let n=e.node,i=null;try{n&&typeof n.getMeterState=="function"&&(i=n.getMeterState())}catch{i=null}if(!i||typeof i!="object"){e.meterLevel=0,e.meterPeak=0;return}let a=0,s=0,o=["level","fast","slow","left","right","outPeak","outRms","rms","input","env","mid","side","l","r","peakL","peakR"];for(let d of o){let p=Number(i[d]);Number.isFinite(p)&&p>=0&&(a=Math.max(a,Math.min(1.5,p)))}let l=["peak","transient","clipped","clip","hit","trigger","gateEnv"];for(let d of l){let p=Number(i[d]);Number.isFinite(p)&&p>=0&&(s=Math.max(s,Math.min(1.5,p)))}s===0&&a>0&&(s=Math.min(1,a*.85)),e.meterLevel=ia(a),e.meterPeak=ia(s)}function Ja(e,r){let n=e.state;if(e.lastSample>0&&r-e.lastSample<5)return n;let i=e.lastSample>0?be((r-e.lastSample)/1e3,.004,.05):.016;e.lastSample=r,Ya(e),Qa(e,r);let a=0,s=0,o=0,l=0,d=0,p=e.analyser;if(p)try{if(e.timeFloat){p.getFloatTimeDomainData(e.timeFloat);let h=e.timeFloat,u=0,y=0;for(let w=0;w<h.length;w++){let E=h[w];u+=E*E;let T=E<0?-E:E;T>y&&(y=T)}a=Math.sqrt(u/Math.max(1,h.length)),s=y;let S=Math.max(1,Math.floor(h.length/xe));for(let w=0;w<xe;w++)n.wave[w]=be(h[Math.min(h.length-1,w*S)]||0,-1,1)}else if(e.timeBytes){p.getByteTimeDomainData(e.timeBytes);let h=e.timeBytes,u=0,y=0;for(let w=0;w<h.length;w++){let E=(h[w]-128)/128;u+=E*E;let T=E<0?-E:E;T>y&&(y=T)}a=Math.sqrt(u/Math.max(1,h.length)),s=y;let S=Math.max(1,Math.floor(h.length/xe));for(let w=0;w<xe;w++)n.wave[w]=be(((h[Math.min(h.length-1,w*S)]||128)-128)/128,-1,1)}if(e.freq){p.getByteFrequencyData(e.freq);let h=e.freq.length,u=Math.max(2,Math.floor(h*.06)),y=Math.max(u+1,Math.floor(h*.28)),S=Math.max(y+1,Math.floor(h*.82)),w=(E,T)=>{let $=0,A=Math.min(h,T);for(let O=E;O<A;O++)$+=e.freq[O];return A>E?$/(A-E)/255:0};o=w(1,u),l=w(u,y),d=w(y,S);for(let E=0;E<Qe;E++){let T=E/Qe,$=(E+1)/Qe,A=Math.max(1,Math.floor(1+Math.pow(T,1.8)*(h-2))),O=Math.max(A+1,Math.floor(1+Math.pow($,1.8)*(h-2))),ne=0;for(let D=A;D<Math.min(h,O);D++)ne=Math.max(ne,e.freq[D]);n.spectrum[E]=Math.pow(ne/255,.82)}}}catch{}let b=re(Math.max(a*2.8,e.meterLevel));s=re(Math.max(s*1.35,e.meterPeak,b*.82));let c=b>.014||s>.03;if(!p)for(let h=0;h<Qe;h++){let u=c?s*Math.pow(1-h/Qe,.8)*(.55+.45*Math.sin(r*.004+h*.7)):0;n.spectrum[h]+=(Math.max(0,u)-n.spectrum[h])*.25}let f=be(i*28,.05,.7),v=be(i*6.5,.02,.25);n.level+=(b-n.level)*(b>n.level?f:v),n.rms=a,n.peak=Math.max(s,n.peak*Math.exp(-i*5.2)),n.bass+=(re(o*1.25)-n.bass)*(o>n.bass?.45:.16),n.mid+=(re(l*1.2)-n.mid)*(l>n.mid?.45:.16),n.high+=(re(d*1.35)-n.high)*(d>n.high?.45:.16),n.active=c,n.time=r/1e3,e.slowLevel+=(b-e.slowLevel)*(b>e.slowLevel?.12:.045);let k=Math.max(0,s-e.prevPeak);e.prevPeak+=(s-e.prevPeak)*(s>e.prevPeak?.5:.06);let m=re(Math.max(k*2.2,(s-e.slowLevel*.55)*1.15));n.transient=m,m>.22&&r-e.lastKick>90&&(e.lastKick=r,e.kick=Math.max(e.kick,Math.min(1,m*1.15)),e.springVel+=m*6.5),e.kick*=Math.exp(-i*4.8);let x=c?n.level*.55+n.peak*.65:0;return e.springVel+=(x-e.spring)*170*i,e.springVel*=Math.exp(-11*i),e.spring+=e.springVel*i,e.spring<0?(e.spring=0,e.springVel=0):e.spring>1.8&&(e.spring=1.8),n.spring=e.spring,n.kick=re(Math.max(e.kick,e.spring*.55)),n}function Xa(e){if(!e||typeof e!="object"&&typeof e!="function"){let n=la(e);return n.triedAnalyser=!0,n}let r=oa.get(e);return r||(r=la(e),oa.set(e,r)),r}function ca(e){let r=Xa(e);return Ja(r,Ka())}var vt=[],Za=new WeakMap,pa=new WeakMap,qt=new WeakMap,kt=0,Dt=0;function er(e,r,n,i,a,s){vt.push({node:e,el:r,stage:n,glowEl:i,arcEl:a,accent:s,deadFrames:0}),sr()}function tr(e){let r=(e||ut).trim(),n=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r);if(n){let a=n[1];return a.length===3?[parseInt(a[0]+a[0],16),parseInt(a[1]+a[1],16),parseInt(a[2]+a[2],16)]:[parseInt(a.slice(0,2),16),parseInt(a.slice(2,4),16),parseInt(a.slice(4,6),16)]}let i=/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(r);return i?[Number(i[1]),Number(i[2]),Number(i[3])]:[255,136,0]}function Gt(e,r){let[n,i,a]=tr(e);return`rgba(${n},${i},${a},${re(r).toFixed(3)})`}function ar(e,r){if(!e||pa.has(e)||e.dataset.ppReactive==="1"||e.classList.contains("pp-wgk-reactive-trail"))return;let n=e.parentNode;if(!n)return;e.dataset.ppReactive="1";let i=document.createElement("div");i.className="pp-wgk-reactive-wrap",n.insertBefore(i,e),i.appendChild(e);let a=document.createElement("canvas");a.className="pp-wgk-reactive-trail",a.setAttribute("aria-hidden","true"),a.width=Math.max(1,e.width||480),a.height=Math.max(1,e.height||200),i.appendChild(a);let s={canvas:e,overlay:a,ctx:a.getContext("2d"),node:r.node,accent:r.accent,trails:[new Float32Array(xe),new Float32Array(xe),new Float32Array(xe)],deadFrames:0};r.overlayList.push(s),pa.set(e,s)}function rr(e,r,n,i){let a=qt.get(e);return a?a.node=r:(a={node:r,accent:n,lastScan:0,childCount:-1,overlayList:[],meterList:[]},qt.set(e,a),e.classList.add("pp-wgk--reactive")),(i-a.lastScan>350||a.childCount!==e.childElementCount)&&(a.lastScan=i,a.childCount=e.childElementCount,e.querySelectorAll("canvas").forEach(s=>ar(s,a)),a.meterList=Array.from(e.querySelectorAll(".pp-wgk-ledmeter"))),a.overlayList=a.overlayList.filter(s=>s.canvas.isConnected&&s.overlay.isConnected),a}function nr(e,r,n){let i=e.canvas,a=e.overlay,s=e.ctx;if(!s||!a.isConnected)return;(a.width!==i.width||a.height!==i.height)&&(a.width=Math.max(1,i.width||480),a.height=Math.max(1,i.height||200));let o=a.width,l=a.height;s.clearRect(0,0,o,l);let d=n/1e3,p=r.level,b=r.peak,c=Math.min(1.4,r.spring),f=re(p*.62+c*.48+b*.18),v=ut;e.trails.pop();let k=new Float32Array(xe);for(let w=0;w<xe;w++){let E=r.wave[w]||0,T=Math.sin(d*2.2+w*.36)*.14+Math.sin(d*3.7+w*.91)*.05;k[w]=E*(.35+b*.9+c*.35)+T*(r.active?.25:.55)}e.trails.unshift(k),e.trails.length>3&&(e.trails.length=3),s.save(),s.globalCompositeOperation="lighter";let m=l*.58,x=l*(.04+Math.min(.14,f*.1+b*.055));for(let w=e.trails.length-1;w>=0;w--){let E=e.trails[w],T=(.1+f*.32)*(1-w*.3);s.beginPath();for(let $=0;$<xe;$++){let A=$/(xe-1)*o,O=m+E[$]*x;$===0?s.moveTo(A,O):s.lineTo(A,O)}s.strokeStyle=Gt(v,T),s.lineWidth=Math.max(.7,(.8+f*1.35)*(1-w*.2)*(o/480)),s.lineJoin="round",s.shadowColor=v,s.shadowBlur=4+b*8+c*5,s.stroke()}let h=Qe,u=Math.max(1,o*.0035),y=Math.max(1.2,(o-u*(h-1))/h-u),S=l*(.06+Math.min(.2,f*.15+c*.06));for(let w=0;w<h;w++){let E=r.spectrum[w]||0;!r.active&&E<.01&&(E=.05+.05*Math.max(0,Math.sin(d*2.4+w*.55)));let T=Math.pow(re(E),.85)*(.35+f*.75),$=Math.max(1,T*S),A=w*(y+u),O=s.createLinearGradient(0,l,0,l-$);O.addColorStop(0,Gt(ut,.08+f*.18)),O.addColorStop(.65,Gt(Lt,.2+f*.3)),O.addColorStop(1,`rgba(74,222,128,${(.16+f*.42).toFixed(3)})`),s.fillStyle=O,s.shadowColor=v,s.shadowBlur=2+b*5,s.fillRect(A,l-$,y,$)}s.restore()}function jt(e){kt=0;let r=!1;for(let n=vt.length-1;n>=0;n--){let i=vt[n];if(!i.el.isConnected){i.deadFrames+=1,i.deadFrames>90&&vt.splice(n,1);continue}i.deadFrames=0,r=!0;let a=i.el.closest(".pp-wgk");a&&rr(a,i.node,i.accent,e);let s=ca(i.node),o=re(s.level*.52+s.peak*.42+s.kick*.55),l=be(s.spring,0,1.4);i.stage.style.setProperty("--wgk-pulse",o.toFixed(3)),i.stage.style.setProperty("--wgk-spring",l.toFixed(3)),i.stage.classList.toggle("is-hot",o>.3||s.kick>.25),i.glowEl&&(i.glowEl.style.opacity=be(.28+s.level*.32+l*.45,0,1).toFixed(3),i.glowEl.style.strokeWidth=(4.4+Math.min(3.6,l*2.6)).toFixed(2)),i.arcEl&&(i.arcEl.style.filter=l>.15?`drop-shadow(0 0 ${(2+l*6).toFixed(1)}px ${i.accent})`:"")}vt.forEach(n=>{if(!n.el.isConnected)return;let i=n.el.closest(".pp-wgk");if(!i)return;let a=qt.get(i);if(!a)return;let s=ca(a.node);i.style.setProperty("--wgk-level",s.level.toFixed(3)),i.style.setProperty("--wgk-peak",s.peak.toFixed(3)),i.classList.toggle("pp-wgk--live",s.active);for(let o of a.overlayList)o.overlay.isConnected&&o.canvas.offsetParent!==null&&(r=!0,nr(o,s,e));for(let o of a.meterList){if(!o.isConnected)continue;let l=Za.get(o);if(!l)continue;let d=Number(o.dataset.ppSet||"0");e-d>160&&l.set(s.level,Math.max(s.peak,s.kick)),o.style.setProperty("--wgk-pulse",re(s.level*.5+s.kick*.7).toFixed(3))}}),r?(Dt=0,kt=requestAnimationFrame(jt)):(Dt+=1,Dt<40&&(kt=requestAnimationFrame(jt)))}function sr(){typeof requestAnimationFrame=="function"&&(kt||(Dt=0,kt=requestAnimationFrame(jt)))}var ka={identifier:"com.riffbox.wam.serum-wave",name:"PocketProd SerumWave",vendor:"PocketProd.",description:"Dual morphing wavetable polyphonic synth with 8-voice unison detune/blend, sub oscillator, multi-mode resonant filter, 3 ADSR envelopes, 3 tempo-synced LFOs and Hyper/Dimension, Distortion, Chorus and Reverb FX rack.",version:"1.0.0",apiVersion:"2.0.0",thumbnail:"",keywords:["instrument","synth","wavetable","unison","serum","polyphonic"],isInstrument:!0,website:"",hasAudioInput:!1,hasAudioOutput:!0,hasAutomationInput:!0,hasAutomationOutput:!1,hasMidiInput:!0,hasMidiOutput:!1,hasOscInput:!1,hasOscOutput:!1,hasSysexInput:!1,hasSysexOutput:!1,hasMpeInput:!1,hasMpeOutput:!1},or=e=>{let r=globalThis,n=r.webAudioModules.getModuleScope(e),{WamProcessor:i,WamParameterInfo:a}=n,s=Math.PI*2,o=(m,x,h)=>m<x?x:m>h?h:m,l=10,d=8,p=[4,2,1,.5,.25,1/3,1/6],b=(m,x,h)=>{let u=h-Math.floor(h);if(m===0){let w=2*u-1,E=u<.5?1:-1,T=1-4*Math.abs(u-.5);return x<.5?w+(E-w)*x*2:E+(T-E)*(x-.5)*2}if(m===1){let w=1+x*4,E=Math.sin(s*u+x*3.1),T=Math.sin(s*u*(1+Math.floor(x*3)))*.65;return Math.tanh((E*.6+T)*w*1.4)*.9}if(m===2){let w=2*u-1,E=Math.sin(s*u*(1+x*5)+w*(1+x*2));return Math.tanh((w*.65+E*.65)*(1.2+x*2))*.85}let y=1+x*3.5,S=Math.sin(s*u*y)*x*2.4;return Math.sin(s*u+S)*.85+Math.sin(s*u*2)*.15},c=(m,x,h,u,y,S,w)=>m.stage===0?0:(m.stage===1?(m.level+=1/Math.max(.002,x)/S,m.level>=1&&(m.level=1,m.stage=2)):m.stage===2?(m.level+=(u-m.level)*Math.min(1,1/Math.max(.002,h)/S),m.level<5e-4&&u<=.001&&(m.stage=w?3:4)):m.stage===3?m.level+=(u-m.level)*.01:(m.level-=m.level/Math.max(.004,y)/S,m.level<=3e-4&&(m.level=0,m.stage=0)),m.level),f=(m,x,h,u,y,S)=>new a(m,Object.assign({type:"float",label:x,defaultValue:h,minValue:u,maxValue:y},S||{})),v=(m,x,h,u)=>new a(m,{type:"choice",label:x,defaultValue:h,minValue:0,maxValue:u.length-1,choices:u});class k extends i{constructor(x){super(x),this._blocks=0}_generateWamParameterInfo(){let x=(h,u,y,S)=>{let w={};return w[`lfo${h}Rate`]=v(`lfo${h}Rate`,`LFO ${h} Rate`,u,["1/1","1/2","1/4","1/8","1/16","1/8T","1/16T"]),w[`lfo${h}Target`]=v(`lfo${h}Target`,`LFO ${h} Target`,y,["Off","Cutoff","Pitch","WT Pos","Volume"]),w[`lfo${h}Depth`]=f(`lfo${h}Depth`,`LFO ${h} Depth`,S,0,1),w};return Object.assign({bpm:f("bpm","Tempo",120,60,180,{units:"BPM"}),osc1Wave:v("osc1Wave","Osc 1 Table",0,["Basic Shapes","Digital","Monster","FM / Harmonic"]),osc1Pos:f("osc1Pos","Osc 1 Position",.2,0,1),osc1Level:f("osc1Level","Osc 1 Level",.72,0,1),osc1Oct:v("osc1Oct","Osc 1 Octave",2,["-2","-1","0","+1","+2"]),osc2Wave:v("osc2Wave","Osc 2 Table",1,["Basic Shapes","Digital","Monster","FM / Harmonic"]),osc2Pos:f("osc2Pos","Osc 2 Position",.35,0,1),osc2Level:f("osc2Level","Osc 2 Level",.55,0,1),osc2Oct:v("osc2Oct","Osc 2 Octave",2,["-2","-1","0","+1","+2"]),uniDetune:f("uniDetune","Unison Detune",.32,0,1),uniBlend:f("uniBlend","Unison Blend",.65,0,1),subLevel:f("subLevel","Sub Level",.38,0,1),subWave:v("subWave","Sub Wave",0,["Sine","Saw","Square"]),subOct:v("subOct","Sub Octave",0,["-1 Oct","-2 Oct"]),filterType:v("filterType","Filter Type",0,["Low Pass","High Pass","Band Pass","Notch"]),cutoff:f("cutoff","Cutoff",2200,30,18e3,{units:"Hz",exponent:.6}),resonance:f("resonance","Resonance",.28,0,1),filterDrive:f("filterDrive","Filter Drive",.15,0,1),ampA:f("ampA","Amp Attack",.008,0,1),ampD:f("ampD","Amp Decay",.25,0,1),ampS:f("ampS","Amp Sustain",.72,0,1),ampR:f("ampR","Amp Release",.22,0,1),env2A:f("env2A","Filter Attack",.006,0,1),env2D:f("env2D","Filter Decay",.22,0,1),env2S:f("env2S","Filter Sustain",.25,0,1),env2R:f("env2R","Filter Release",.3,0,1),env2Amt:f("env2Amt","Filter Env Amount",.55,0,1),env3A:f("env3A","Aux Attack",.01,0,1),env3D:f("env3D","Aux Decay",.35,0,1),env3S:f("env3S","Aux Sustain",.3,0,1),env3R:f("env3R","Aux Release",.3,0,1),env3Amt:f("env3Amt","WT Pos Env Amount",.35,0,1),fxHyper:f("fxHyper","Hyper / Dimension",.32,0,1),fxDist:f("fxDist","Distortion",.12,0,1),fxChorus:f("fxChorus","Chorus",.26,0,1),fxReverb:f("fxReverb","Reverb",.24,0,1),master:f("master","Master",.8,0,1)},x(1,2,1,.25),x(2,3,3,.15),x(3,4,0,0))}_initialize(){super._initialize();let x=r.sampleRate||48e3;this._sr=x,this._voices=[];for(let u=0;u<l;u++)this._voices.push({active:!1,pitch:60,freq:261.6,vel:.8,age:0,gate:!1,ph1:new Float32Array(d),ph2:new Float32Array(d),sub:0,env:[{stage:0,level:0},{stage:0,level:0},{stage:0,level:0}],ic:new Float32Array(8)});this._age=0,this._lfoPhase=new Float32Array(3),this._lfoPhase[1]=.25,this._lfoPhase[2]=.5,this._fxBufL=new Float32Array(4096),this._fxBufR=new Float32Array(4096),this._fxW=0,this._fxPh=0,this._rev=[];let h=[1557,1617,1491,1422,1277,1356,1188,1116];for(let u=0;u<8;u++)this._rev.push({buf:new Float32Array(Math.max(32,Math.round(h[u]*x/44100))),idx:0,lp:0});this._revWetL=0,this._revWetR=0}_noteOn(x,h){let u=null,y=null;for(let w=0;w<l;w++){let E=this._voices[w];if(!E.active){u=E;break}(!y||E.age<y.age)&&(y=E)}u||(u=y);let S=440*Math.pow(2,(x-69)/12);u.active=!0,u.pitch=x,u.freq=S,u.vel=o(h,.05,1),u.gate=!0,u.age=++this._age,u.ph1.fill(0),u.ph2.fill(0),u.sub=0,u.ic.fill(0),u.env[0].stage=1,u.env[0].level=0,u.env[1].stage=1,u.env[1].level=0,u.env[2].stage=1,u.env[2].level=0}_noteOff(x){for(let h=0;h<l;h++){let u=this._voices[h];if(u.active&&u.gate&&u.pitch===x){u.gate=!1;for(let y=0;y<3;y++)u.env[y].stage!==0&&(u.env[y].stage=4)}}}_allOff(){for(let x=0;x<l;x++){let h=this._voices[x];h.gate=!1,h.active=!1;for(let u=0;u<3;u++)h.env[u].stage=0,h.env[u].level=0}}_onMidi(x){let h=x&&x.bytes;if(!h||h.length<2)return;let u=h[0]&240,y=h[1]&127,S=h[2]==null?0:h[2]&127;u===144&&S>0?this._noteOn(y,S/127):u===128||u===144&&S===0?this._noteOff(y):u===176&&(y===123||y===120)&&this._allOff()}_process(x,h,u,y){let S=y[0];if(!S||S.length===0)return;let w=S[0],E=S.length>1?S[1]:null,T=this._sr,$=this._parameterInterpolators,A=te=>$[te]?$[te].values[x]:0,O=o(A("bpm"),60,180),ne=o(Math.round(A("osc1Wave")),0,3),D=o(Math.round(A("osc2Wave")),0,3),N=o(A("osc1Pos"),0,1),K=o(A("osc2Pos"),0,1),he=o(A("osc1Level"),0,1),we=o(A("osc2Level"),0,1),Se=Math.round(A("osc1Oct"))-2,Xe=Math.round(A("osc2Oct"))-2,Ve=o(A("uniDetune"),0,1),ke=o(A("uniBlend"),0,1),Le=o(A("subLevel"),0,1),ze=o(Math.round(A("subWave")),0,2),L=Math.round(A("subOct"))===0?.5:.25,C=o(Math.round(A("filterType")),0,3),I=o(A("cutoff"),30,T*.42),G=o(A("resonance"),0,1),U=o(A("filterDrive"),0,1),z=[[o(A("ampA"),0,1)*1.5,o(A("ampD"),0,1)*1.5,o(A("ampS"),0,1),o(A("ampR"),0,1)*2],[o(A("env2A"),0,1)*1.5,o(A("env2D"),0,1)*1.5,o(A("env2S"),0,1),o(A("env2R"),0,1)*2],[o(A("env3A"),0,1)*1.5,o(A("env3D"),0,1)*1.5,o(A("env3S"),0,1),o(A("env3R"),0,1)*2]],Ze=o(A("env2Amt"),0,1),Pe=o(A("env3Amt"),0,1),et=[],De=[],He=[];for(let te=1;te<=3;te++){let ht=o(Math.round(A(`lfo${te}Rate`)),0,p.length-1);et.push(O/60/p[ht]/T),De.push(o(Math.round(A(`lfo${te}Target`)),0,4)),He.push(o(A(`lfo${te}Depth`),0,1))}let Ue=o(A("fxHyper"),0,1),ce=o(A("fxDist"),0,1),gt=o(A("fxChorus"),0,1),ft=o(A("fxReverb"),0,1),ee=o(A("master"),0,1)*.38,tt=1/Math.sqrt(d),at=Ve*42,rt=.35+G*12,Ge=1+U*3,Nt=this._voices,Ne=this._fxBufL,nt=this._fxBufR,_t=this._rev,Te=_t.length,Fe=this._fxW,Ae=this._fxPh,Ie=this._lfoPhase;for(let te=x;te<h;te++){for(let P=0;P<3;P++)Ie[P]+=et[P],Ie[P]>=1&&(Ie[P]-=1);let ht=[Math.sin(s*Ie[0]),Math.sin(s*Ie[1]),Math.sin(s*Ie[2])],mt=0,st=0;for(let P=0;P<l;P++){let M=Nt[P];if(!M.active)continue;let F=c(M.env[0],z[0][0],z[0][1],z[0][2],z[0][3],T,M.gate),B=c(M.env[1],z[1][0],z[1][1],z[1][2],z[1][3],T,M.gate),Z=c(M.env[2],z[2][0],z[2][1],z[2][2],z[2][3],T,M.gate);if(M.env[0].stage===0){M.active=!1;continue}let Y=B*Ze*5,q=0,Q=Z*Pe*.45,pe=1;for(let H=0;H<3;H++){let me=De[H];if(me===0||He[H]<=0)continue;let Ye=ht[H]*He[H];me===1?Y+=Ye*4:me===2?q+=Ye*12:me===3?Q+=Ye*.5:pe*=1-Math.max(0,Ye)*.8}let je=o(I*Math.pow(2,Y),25,T*.44),de=Math.tan(Math.PI*je/T),ue=1/rt,ae=1/(1+de*(de+ue)),oe=de*ae,We=de*oe,W=M.freq*Math.pow(2,q/12),J=((N+Q)%1+1)%1,lt=((K+Q*.7)%1+1)%1,wt=W*Math.pow(2,Se),zt=W*Math.pow(2,Xe),ct=0,V=0;for(let H=0;H<d;H++){let me=d>1?H/(d-1)*2-1:0,Ye=me*(.15+ke*.85),ya=Math.cos((Ye+1)*Math.PI*.25),_a=Math.sin((Ye+1)*Math.PI*.25),Qt=Math.pow(2,me*at/1200);M.ph1[H]+=wt*Qt/T,M.ph1[H]>=1&&(M.ph1[H]-=Math.floor(M.ph1[H])),M.ph2[H]+=zt/Qt/T,M.ph2[H]>=1&&(M.ph2[H]-=Math.floor(M.ph2[H]));let Jt=b(ne,J,M.ph1[H])*he+b(D,lt,M.ph2[H])*we*.8;ct+=Jt*ya,V+=Jt*_a}ct*=tt,V*=tt,M.sub+=W*L/T,M.sub>=1&&(M.sub-=Math.floor(M.sub));let j=0;ze===0?j=Math.sin(s*M.sub):ze===1?j=2*M.sub-1:j=M.sub<.5?1:-1,ct+=j*Le*.9,V+=j*Le*.9;let ve=ct*Ge,X=V*Ge;U>.001&&(ve=Math.tanh(ve)/Math.tanh(Ge),X=Math.tanh(X)/Math.tanh(Ge));let ie=M.ic[0],ge=M.ic[1],le=M.ic[2],_e=M.ic[3],Ce=ve-ge,fe=ae*ie+oe*Ce,Re=ge+oe*ie+We*Ce;ie=2*fe-ie,ge=2*Re-ge;let Ee=C===0?Re:C===1?ve-ue*fe-Re:C===2?fe:ve-ue*fe;Ce=X-_e,fe=ae*le+oe*Ce,Re=_e+oe*le+We*Ce,le=2*fe-le,_e=2*Re-_e;let Ke=C===0?Re:C===1?X-ue*fe-Re:C===2?fe:X-ue*fe;M.ic[0]=ie,M.ic[1]=ge,M.ic[2]=le,M.ic[3]=_e;let pt=F*M.vel*pe;mt+=Ee*pt,st+=Ke*pt}Ae+=.55/T,Ae>=1&&(Ae-=1);let ot=Math.sin(s*Ae)*.5+.5,se=Math.sin(s*(Ae+.37))*.5+.5,Ot=mt,bt=st;Ne[Fe]=Ot,nt[Fe]=bt;let it=(P,M)=>{let F=Fe-M;for(;F<0;)F+=4096;let B=Math.floor(F),Z=B+1&4095,Y=F-B;return P[B&4095]*(1-Y)+P[Z]*Y},Wt=140+Math.round(ot*80),$t=170+Math.round(se*80),ye=mt*(1-Ue*.35)+it(nt,$t)*Ue*.55,Oe=st*(1-Ue*.35)+it(Ne,Wt)*Ue*.55,Et=Math.round((.011+ot*.008)*T),Mt=Math.round((.014+se*.009)*T);if(ye+=it(Ne,Et)*gt*.45,Oe+=it(nt,Mt)*gt*.45,Fe=Fe+1&4095,ce>.001){let P=1+ce*14;ye=Math.tanh(ye*P)/Math.tanh(P),Oe=Math.tanh(Oe*P)/Math.tanh(P)}let qe=0,t=0,g=.62+ft*.26;for(let P=0;P<Te;P++){let M=_t[P],F=M.buf.length,B=M.buf[M.idx];M.lp+=.35*(B-M.lp);let Z=(P%2===0?ye:Oe)*.25+(P>=4?t*.1:qe*.1);M.buf[M.idx]=Z+M.lp*g,M.idx=M.idx+1>=F?0:M.idx+1,P%2===0?qe+=B:t+=B}qe*=.16*ft,t*=.16*ft,ye+=qe,Oe+=t;let _=ye*ee,R=Oe*ee;_=Math.tanh(_*1.25)*.9,R=Math.tanh(R*1.25)*.9,w[te]=Number.isFinite(_)?_:0,E&&(E[te]=Number.isFinite(R)?R:0)}if(this._fxW=Fe,this._fxPh=Ae,this._blocks++,this._blocks>=8){this._blocks=0;try{this.port.postMessage({__ppMeter:{active:this._voices.some(te=>te.active)}})}catch{}}}}if(!n.PocketProdSerumWaveProcessor){n.PocketProdSerumWaveProcessor=k;try{r.registerProcessor(e,k)}catch(m){console.warn(m)}}return k},Vt=class extends ta{static async addModules(r,n){await super.addModules(r,n),await Be(r.audioWorklet,or,n)}constructor(r){super(r,{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",processorOptions:{}})}async setParameterValues(r){await super.setParameterValues(r);for(let n of Object.keys(r))this._onEvent({type:"wam-automation",data:r[n]})}async setState(r){if(await super.setState(r),r&&r.parameterValues)for(let n of Object.keys(r.parameterValues))this._onEvent({type:"wam-automation",data:r.parameterValues[n]})}},Yt=class extends Xt{constructor(r,n){super(r,n),Object.assign(this._descriptor,ka)}async createAudioNode(){await Vt.addModules(this.audioContext,this.moduleId);let r=new Vt(this);return await r._initialize(),r}async createGui(){let r=this.audioNode,n={},i={};try{let[t,g]=await Promise.all([r.getParameterInfo(),r.getParameterValues(!1)]);n=t||{},i=g||{}}catch(t){console.warn("SerumWave GUI could not read parameters",t)}let a=new Map;for(let t of Object.values(n)){if(!t||typeof t!="object")continue;let g=typeof t.id=="string"&&t.id?t.id:"";g&&a.set(g,{...t,id:g})}let s=t=>{let g=i[t]?.value;return Number.isFinite(g)?g:a.get(t)?.defaultValue??0},o=(t,g)=>{a.get(t)&&Promise.resolve(r.setParameterValues({[t]:{id:t,value:g,normalized:!1}})).catch(()=>{})},l=t=>Math.max(0,Math.min(1,Number.isFinite(t)?t:0)),d=(t,g,_)=>Math.max(g,Math.min(_,Number.isFinite(t)?t:g)),p=t=>`${Math.round(l(t)*100)}%`,b=t=>t>=1e3?`${(t/1e3).toFixed(2)} kHz`:`${Math.round(t)} Hz`,c=t=>`${Math.round(l(t)*1e3)} ms`,f=t=>`${Math.round(l(t)*50)} ct`,v=t=>`${Math.round(t)} BPM`,k="#f472b6",m=["#f472b6","#a78bfa","#22d3ee"],x=va({title:"SerumWave",subtitle:"DUAL WAVETABLE",tagline:"Dark-neon wavetable synth with animated 3D tables, dual filters and draggable LFO shapes.",accent:k,variant:"obsidian",screws:!0,presetId:ka.identifier,presets:[{name:"Init Saw",values:{bpm:120,osc1Wave:0,osc1Pos:0,osc1Level:.8,osc1Oct:2,osc2Wave:0,osc2Pos:0,osc2Level:0,osc2Oct:2,uniDetune:.08,uniBlend:.3,subLevel:.1,subWave:0,subOct:0,filterType:0,cutoff:12e3,resonance:.05,filterDrive:0,ampA:.005,ampD:.3,ampS:.85,ampR:.18,env2A:.005,env2D:.2,env2S:.5,env2R:.25,env2Amt:.1,env3A:.01,env3D:.3,env3S:.3,env3R:.3,env3Amt:0,fxHyper:0,fxDist:0,fxChorus:0,fxReverb:.05,lfo1Rate:2,lfo1Target:0,lfo1Depth:0,lfo2Rate:3,lfo2Target:0,lfo2Depth:0,lfo3Rate:4,lfo3Target:0,lfo3Depth:0,master:.8}},{name:"Rage SuperLead",values:{bpm:120,osc1Wave:2,osc1Pos:.55,osc1Level:.92,osc1Oct:3,osc2Wave:1,osc2Pos:.4,osc2Level:.6,osc2Oct:3,uniDetune:.42,uniBlend:.85,subLevel:.22,subWave:0,subOct:0,filterType:0,cutoff:6200,resonance:.3,filterDrive:.55,ampA:.004,ampD:.2,ampS:.78,ampR:.22,env2A:.004,env2D:.2,env2S:.4,env2R:.25,env2Amt:.5,env3A:.005,env3D:.25,env3S:.3,env3R:.3,env3Amt:.2,fxHyper:.5,fxDist:.35,fxChorus:.2,fxReverb:.22,lfo1Rate:3,lfo1Target:2,lfo1Depth:.08,lfo2Rate:3,lfo2Target:0,lfo2Depth:0,lfo3Rate:4,lfo3Target:0,lfo3Depth:0,master:.82}},{name:"Pluggnb Sine Bell",values:{bpm:120,osc1Wave:3,osc1Pos:.35,osc1Level:.85,osc1Oct:3,osc2Wave:3,osc2Pos:.6,osc2Level:.5,osc2Oct:4,uniDetune:.14,uniBlend:.5,subLevel:.12,subWave:0,subOct:0,filterType:0,cutoff:9e3,resonance:.12,filterDrive:.08,ampA:.002,ampD:.24,ampS:.05,ampR:.32,env2A:.002,env2D:.18,env2S:.05,env2R:.3,env2Amt:.55,env3A:.002,env3D:.22,env3S:.05,env3R:.3,env3Amt:.4,fxHyper:.3,fxDist:.05,fxChorus:.35,fxReverb:.42,lfo1Rate:3,lfo1Target:3,lfo1Depth:.06,lfo2Rate:3,lfo2Target:0,lfo2Depth:0,lfo3Rate:4,lfo3Target:0,lfo3Depth:0,master:.8}},{name:"Hyperpop Detune",values:{bpm:120,osc1Wave:1,osc1Pos:.65,osc1Level:.85,osc1Oct:3,osc2Wave:1,osc2Pos:.25,osc2Level:.7,osc2Oct:3,uniDetune:.85,uniBlend:.95,subLevel:.25,subWave:0,subOct:0,filterType:0,cutoff:11e3,resonance:.22,filterDrive:.25,ampA:.003,ampD:.25,ampS:.8,ampR:.28,env2A:.004,env2D:.22,env2S:.45,env2R:.3,env2Amt:.35,env3A:.005,env3D:.3,env3S:.4,env3R:.3,env3Amt:.3,fxHyper:.8,fxDist:.2,fxChorus:.55,fxReverb:.45,lfo1Rate:4,lfo1Target:3,lfo1Depth:.12,lfo2Rate:2,lfo2Target:2,lfo2Depth:.06,lfo3Rate:4,lfo3Target:0,lfo3Depth:0,master:.82}},{name:"Sub Zero 808",values:{bpm:120,osc1Wave:2,osc1Pos:.15,osc1Level:.9,osc1Oct:1,osc2Wave:0,osc2Pos:0,osc2Level:.35,osc2Oct:1,uniDetune:.06,uniBlend:.35,subLevel:.92,subWave:0,subOct:1,filterType:0,cutoff:420,resonance:.14,filterDrive:.3,ampA:.002,ampD:.3,ampS:.9,ampR:.06,env2A:.002,env2D:.22,env2S:.4,env2R:.15,env2Amt:.25,env3A:.002,env3D:.25,env3S:.1,env3R:.2,env3Amt:.05,fxHyper:.05,fxDist:.18,fxChorus:.02,fxReverb:0,lfo1Rate:2,lfo1Target:0,lfo1Depth:0,lfo2Rate:3,lfo2Target:0,lfo2Depth:0,lfo3Rate:4,lfo3Target:0,lfo3Depth:0,master:.88}},{name:"Dark Pad Choir",values:{bpm:120,osc1Wave:0,osc1Pos:.25,osc1Level:.7,osc1Oct:2,osc2Wave:3,osc2Pos:.5,osc2Level:.62,osc2Oct:2,uniDetune:.52,uniBlend:.9,subLevel:.22,subWave:0,subOct:0,filterType:0,cutoff:1100,resonance:.18,filterDrive:.12,ampA:.55,ampD:.55,ampS:.86,ampR:.75,env2A:.5,env2D:.55,env2S:.55,env2R:.6,env2Amt:.25,env3A:.45,env3D:.6,env3S:.5,env3R:.6,env3Amt:.35,fxHyper:.55,fxDist:.05,fxChorus:.65,fxReverb:.78,lfo1Rate:0,lfo1Target:1,lfo1Depth:.14,lfo2Rate:2,lfo2Target:3,lfo2Depth:.2,lfo3Rate:4,lfo3Target:4,lfo3Depth:.06,master:.78}},{name:"Acid Squelch",values:{bpm:120,osc1Wave:0,osc1Pos:.08,osc1Level:.92,osc1Oct:2,osc2Wave:1,osc2Pos:.8,osc2Level:.15,osc2Oct:2,uniDetune:.05,uniBlend:.35,subLevel:.35,subWave:1,subOct:0,filterType:0,cutoff:320,resonance:.88,filterDrive:.65,ampA:.002,ampD:.22,ampS:.62,ampR:.1,env2A:.002,env2D:.1,env2S:.04,env2R:.15,env2Amt:.9,env3A:.002,env3D:.2,env3S:.2,env3R:.2,env3Amt:.2,fxHyper:.08,fxDist:.45,fxChorus:.06,fxReverb:.1,lfo1Rate:3,lfo1Target:1,lfo1Depth:.22,lfo2Rate:3,lfo2Target:0,lfo2Depth:0,lfo3Rate:4,lfo3Target:0,lfo3Depth:0,master:.78}},{name:"Warm Pad",values:{bpm:120,osc1Wave:0,osc1Pos:.35,osc1Level:.72,osc1Oct:2,osc2Wave:2,osc2Pos:.4,osc2Level:.6,osc2Oct:1,uniDetune:.55,uniBlend:.85,subLevel:.25,subWave:0,subOct:0,filterType:0,cutoff:1300,resonance:.22,filterDrive:.1,ampA:.38,ampD:.5,ampS:.82,ampR:.55,env2A:.4,env2D:.5,env2S:.5,env2R:.3,env2Amt:.3,env3Amt:0,fxHyper:.45,fxDist:.05,fxChorus:.5,fxReverb:.55,lfo1Rate:2,lfo1Target:0,lfo1Depth:0,lfo2Rate:3,lfo2Target:3,lfo2Depth:.15,lfo3Rate:4,lfo3Target:0,lfo3Depth:0,master:.78}},{name:"Glass Pluck",values:{bpm:120,osc1Wave:3,osc1Pos:.6,osc1Level:.8,osc1Oct:3,osc2Wave:0,osc2Pos:.2,osc2Level:.35,osc2Oct:2,uniDetune:.25,uniBlend:.55,subLevel:.1,subWave:0,subOct:0,filterType:0,cutoff:3600,resonance:.35,filterDrive:.1,ampA:.005,ampD:.16,ampS:.05,ampR:.28,env2A:.005,env2D:.18,env2S:.08,env2R:.3,env2Amt:.7,env3Amt:.4,fxHyper:.35,fxDist:.08,fxChorus:.3,fxReverb:.42,lfo1Rate:2,lfo1Target:1,lfo1Depth:.12,lfo2Rate:3,lfo2Target:0,lfo2Depth:0,lfo3Rate:4,lfo3Target:0,lfo3Depth:0,master:.8}}]}),h=x.root,u=x.body;h.classList.add("pp-sw"),h.style.background="radial-gradient(120% 95% at 18% 0%, rgba(126,34,206,0.34), transparent 58%), radial-gradient(95% 70% at 92% 8%, rgba(34,211,238,0.16), transparent 60%), linear-gradient(160deg, #160b23 0%, #090610 52%, #130a1d 100%)",h.style.borderColor="rgba(244,114,182,0.28)",h.style.setProperty("--wgk-ink","#fdf2f8"),h.style.setProperty("--wgk-ink-soft","#b6a4cf"),h.style.setProperty("--wgk-line","rgba(244,114,182,0.22)"),h.style.setProperty("--wgk-inset","rgba(10,6,18,0.52)"),h.style.setProperty("--wgk-value-bg","rgba(8,5,15,0.86)"),Je("pp-sw-style",`.pp-sw .pp-wgk-title{letter-spacing:0.08em;text-shadow:0 0 16px rgba(244,114,182,0.5);}
.pp-sw .pp-wgk-kicker{color:#8ee8f5;}
.pp-sw .pp-wgk-subtitle{color:#22d3ee;text-shadow:0 0 10px rgba(34,211,238,0.4);}
.pp-sw .pp-wgk-tagline{color:#c0aed8;}
.pp-sw-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0;padding:6px 9px;border-radius:9px;border:1px solid rgba(244,114,182,0.28);background:linear-gradient(90deg, rgba(244,114,182,0.09), rgba(34,211,238,0.06));font-family:"JetBrains Mono",ui-monospace,monospace;}
.pp-sw-strip span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;font-weight:700;color:#fce7f3;letter-spacing:0.02em;}
.pp-sw-strip span:last-child{flex:none;white-space:nowrap;font-size:8px;font-weight:700;color:#67e8f9;letter-spacing:0.06em;}
.pp-sw-canvas{display:block;width:100%;height:auto;border-radius:13px;border:1px solid rgba(244,114,182,0.26);background:#080511;box-shadow:inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 22px rgba(0,0,0,0.46);}
.pp-sw-lfo-canvas{touch-action:none;cursor:crosshair;}
.pp-sw-tabs .pp-wgk-btn{min-height:38px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;background:linear-gradient(180deg, rgba(244,114,182,0.08), rgba(0,0,0,0.24));}
.pp-sw-card{display:flex;flex-direction:column;gap:6px;min-width:0;padding:8px 8px 9px;border-radius:11px;border:1px solid rgba(244,114,182,0.18);background:linear-gradient(180deg, rgba(255,255,255,0.045), rgba(0,0,0,0.2));box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);box-sizing:border-box;}
.pp-sw-cardtitle{display:flex;align-items:center;gap:6px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8.5px;font-weight:700;letter-spacing:0.11em;text-transform:uppercase;line-height:1.3;min-width:0;}
.pp-sw-cardtitle::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;}
.pp-sw-hint{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:8px;letter-spacing:0.05em;color:#8f7aa8;line-height:1.45;}
@media (max-width:400px){.pp-sw .pp-sw-oscgrid{grid-template-columns:minmax(0,1fr) !important;}}.pp-sw .pp-sw-oscgrid>*{min-width:0;}
@media (max-width:350px){.pp-sw .pp-wgk-title-wrap{flex-basis:100%;}.pp-sw .pp-wgk-subtitle{text-align:left;}}`);let y=new Map,S=new Map,w=(t,g,_={})=>{let R=a.get(g);if(!R)return null;_.format&&(R.format=_.format);let P=xa(r,R,s(g),{accent:_.accent||k,size:_.size||58,cap:_.cap||"obsidian",label:_.label,format:_.format});return y.set(g,P),t.appendChild(P.el),P},E=(t,g,_={})=>{let R=a.get(g);if(!R)return null;let P=Array.isArray(R.choices)&&R.choices.length?R.choices:["Off","On"],M=_.labels||P,F=Bt(M,Math.round(s(g)),{accent:_.accent||k,variant:_.variant||"pill",columns:_.columns||Math.min(M.length,4),ariaLabel:_.label||R.label||g,node:r,paramId:g,defaultIndex:Math.round(R.defaultValue??0),onChange:B=>{o(g,B),Te()}});return S.set(g,F),_.className&&F.el.classList.add(_.className),t.appendChild(F.el),F},T=(t,g)=>{let _=y.get(t);return _?_.getValue():s(t)},$=t=>{let g=S.get(t);return g?g.getIndex():Math.round(s(t))},A=(t,g)=>{let _=a.get(t)?.choices;return Array.isArray(_)&&_[Math.max(0,Math.min(_.length-1,$(t)))]||g},O=document.createElement("div");O.className="pp-sw-strip";let ne=document.createElement("span"),D=document.createElement("span");O.append(ne,D),u.appendChild(O);let N=document.createElement("div");N.style.cssText="display:flex;flex-direction:column;gap:9px;min-width:0;";let K=document.createElement("div");K.style.cssText="display:flex;flex-direction:column;gap:9px;min-width:0;display:none;";let he=document.createElement("div");he.style.cssText="display:flex;flex-direction:column;gap:9px;min-width:0;display:none;";let we=document.createElement("canvas");we.width=520,we.height=232,we.className="pp-sw-canvas",we.setAttribute("aria-label","SerumWave animated 3D wavetable and filter response"),N.appendChild(we),N.appendChild(It("Wavetable Oscillators"));let Se=Me(2,{gap:"7px",narrowCols:1});Se.classList.add("pp-sw-oscgrid");let Xe=(t,g)=>{let _=document.createElement("div");_.className="pp-sw-card";let R=document.createElement("div");R.className="pp-sw-cardtitle",R.style.color=g,R.textContent=`OSC ${t}`,_.appendChild(R),E(_,`osc${t}Wave`,{accent:g,columns:2,label:`Osc ${t} Table`});let P=Me(2,{gap:"5px"});w(P,`osc${t}Pos`,{accent:g,format:p,size:58,label:"Position"}),w(P,`osc${t}Level`,{accent:g,format:p,size:58,label:"Level"}),_.appendChild(P),E(_,`osc${t}Oct`,{accent:g,columns:5,variant:"segment",label:`Osc ${t} Octave`}),Se.appendChild(_)};Xe(1,"#f472b6"),Xe(2,"#a78bfa"),N.appendChild(Se);let Ve=document.createElement("div");Ve.className="pp-sw-card";let ke=document.createElement("div");ke.className="pp-sw-cardtitle",ke.style.color="#22d3ee",ke.textContent="8-VOICE UNISON",Ve.appendChild(ke);let Le=Me(2,{gap:"6px"});w(Le,"uniDetune",{accent:"#22d3ee",format:f,size:58}),w(Le,"uniBlend",{accent:"#22d3ee",format:p,size:58}),Ve.appendChild(Le),N.appendChild(Ve),N.appendChild(It("Sub \xB7 Filter \xB7 Envelopes"));let ze=Me(2,{gap:"7px",narrowCols:1}),L=document.createElement("div");L.className="pp-sw-card";let C=document.createElement("div");C.className="pp-sw-cardtitle",C.style.color="#5ce1b9",C.textContent="SUB OSCILLATOR",L.appendChild(C);let I=Me(2,{gap:"5px"});w(I,"subLevel",{accent:"#5ce1b9",format:p,size:56}),L.appendChild(I),E(L,"subWave",{accent:"#5ce1b9",columns:3}),E(L,"subOct",{accent:"#5ce1b9",columns:2}),ze.appendChild(L);let G=document.createElement("div");G.className="pp-sw-card";let U=document.createElement("div");U.className="pp-sw-cardtitle",U.style.color="#67e8f9",U.textContent="MULTI-MODE FILTER",G.appendChild(U),E(G,"filterType",{accent:"#67e8f9",columns:2});let z=Me(2,{gap:"5px"});w(z,"cutoff",{accent:"#67e8f9",format:b,size:56}),w(z,"resonance",{accent:"#67e8f9",format:p,size:56}),w(z,"filterDrive",{accent:"#fbbf24",format:p,size:56}),w(z,"env2Amt",{accent:"#fbbf24",format:p,size:56,label:"Env Amount"}),G.appendChild(z),ze.appendChild(G),N.appendChild(ze),[["AMP ENVELOPE","amp","#f472b6",!1],["FILTER ENVELOPE","env2","#22d3ee",!1],["AUX / WT ENVELOPE","env3","#fbbf24",!0]].forEach(([t,g,_,R])=>{let P=document.createElement("div");P.className="pp-sw-card";let M=document.createElement("div");M.className="pp-sw-cardtitle",M.style.color=_,M.textContent=t,P.appendChild(M);let F=Me(5,{gap:"5px 4px",narrowCols:2});[["Attack","A",c],["Decay","D",c],["Sustain","S",p],["Release","R",c]].forEach(([Z,Y,q])=>w(F,`${g}${Y}`,{accent:_,format:q,size:52,label:Z})),R&&w(F,"env3Amt",{accent:_,format:p,size:52,label:"Amount"}),P.appendChild(F),N.appendChild(P)});let Pe=document.createElement("canvas");Pe.width=520,Pe.height=124,Pe.className="pp-sw-canvas",Pe.setAttribute("aria-label","SerumWave animated FX rack signal flow"),K.appendChild(Pe),K.appendChild(It("FX Rack"));let et=document.createElement("div");et.className="pp-sw-card";let De=Me(3,{gap:"7px 5px",narrowCols:2});w(De,"fxHyper",{accent:"#c084fc",format:p,size:62,label:"Hyper"}),w(De,"fxDist",{accent:"#fb923c",format:p,size:62}),w(De,"fxChorus",{accent:"#22d3ee",format:p,size:62}),w(De,"fxReverb",{accent:"#818cf8",format:p,size:62}),w(De,"master",{accent:"#f9a8d4",format:p,size:66}),et.appendChild(De),K.appendChild(et);let He=document.createElement("div");He.className="pp-sw-hint",He.textContent="SIGNAL FLOW: HYPER / DIMENSION \u2192 DISTORTION \u2192 CHORUS \u2192 REVERB \u2192 MASTER",K.appendChild(He);let Ue=[0,1,2].map(()=>{let t=[];for(let g=0;g<16;g++)t.push(Math.sin(g/15*Math.PI*2));return t}),ce=0,gt=[],ft=Bt(["LFO 1","LFO 2","LFO 3"],0,{accent:"#a78bfa",variant:"pill",columns:3,ariaLabel:"Select LFO to edit",onChange:t=>{ce=t,gt.forEach((g,_)=>{g.style.display=_===ce?"":"none"}),Te()}});he.appendChild(ft.el);let ee=document.createElement("canvas");ee.width=520,ee.height=156,ee.className="pp-sw-canvas pp-sw-lfo-canvas",ee.setAttribute("aria-label","Draggable LFO shape editor"),he.appendChild(ee);let tt=document.createElement("div");tt.className="pp-sw-hint",tt.textContent="DRAG THE 16 SHAPE POINTS UP OR DOWN \xB7 DEPTH UPDATES LIVE \xB7 SELECT LFO 1 / 2 / 3 ABOVE",he.appendChild(tt);for(let t=1;t<=3;t++){let g=document.createElement("div");g.className="pp-sw-card",g.style.display=t===1?"":"none";let _=m[t-1],R=document.createElement("div");R.className="pp-sw-cardtitle",R.style.color=_,R.textContent=`LFO ${t} \xB7 TEMPO SYNC`,g.appendChild(R),E(g,`lfo${t}Rate`,{accent:_,columns:4,label:`LFO ${t} Rate`}),E(g,`lfo${t}Target`,{accent:_,columns:4,label:`LFO ${t} Target`});let P=Me(2,{gap:"6px"});w(P,`lfo${t}Depth`,{accent:_,format:p,size:62}),g.appendChild(P),gt.push(g),he.appendChild(g)}let at=document.createElement("div");at.className="pp-sw-card";let rt=document.createElement("div");rt.className="pp-sw-cardtitle",rt.style.color="#5ce1b9",rt.textContent="GLOBAL TEMPO / MATRIX",at.appendChild(rt);let Ge=Me(2,{gap:"6px"});w(Ge,"bpm",{accent:"#5ce1b9",format:v,size:58}),at.appendChild(Ge),he.appendChild(at);let Nt=[N,K,he];u.appendChild(N),u.appendChild(K),u.appendChild(he);let Ne=0,nt=Bt(["OSC","FX","MATRIX"],0,{accent:"#f472b6",variant:"segment",columns:3,ariaLabel:"SerumWave tabs",onChange:t=>_t(t)});nt.el.classList.add("pp-sw-tabs"),u.insertBefore(nt.el,N);function _t(t){Ne=t,Nt.forEach((g,_)=>{g.style.display=_===Ne?"flex":"none"}),Te()}function Te(){let t=A("osc1Wave","Basic Shapes"),g=A("osc2Wave","Digital"),_=A("filterType","Low Pass"),R=ce+1,P=A(`lfo${R}Rate`,"1/4"),M=A(`lfo${R}Target`,"Off");ne.textContent=`OSC1 ${t.toUpperCase()} \xB7 OSC2 ${g.toUpperCase()} \xB7 ${_.toUpperCase()} ${b(T("cutoff",2200))}`,D.textContent=`${P} \u2192 ${M.toUpperCase()} \xB7 ${Math.round(T("bpm",120))} BPM`}let Fe=t=>{let g=t&&t.detail&&t.detail.data;if(!g||!g.id||!a.has(g.id))return;let _=a.get(g.id),R=Number(g.value);Number.isFinite(R)&&(g.normalized&&(R=_.minValue+R*(_.maxValue-_.minValue)),y.has(g.id)&&y.get(g.id).setFromCode(R),S.has(g.id)&&S.get(g.id).setIndex(Math.round(R)),Te())};r.addEventListener("wam-automation",Fe);let Ae=(t,g,_)=>{let R=_-Math.floor(_);if(t===0){let F=2*R-1,B=R<.5?1:-1,Z=1-4*Math.abs(R-.5);return g<.5?F+(B-F)*g*2:B+(Z-B)*(g-.5)*2}if(t===1){let F=1+g*4,B=Math.sin(Math.PI*2*R+g*3.1),Z=Math.sin(Math.PI*2*R*(1+Math.floor(g*3)))*.65;return Math.tanh((B*.6+Z)*F*1.4)*.9}if(t===2){let F=2*R-1,B=Math.sin(Math.PI*2*R*(1+g*5)+F*(1+g*2));return Math.tanh((F*.65+B*.65)*(1.2+g*2))*.85}let P=1+g*3.5,M=Math.sin(Math.PI*2*R*P)*g*2.4;return Math.sin(Math.PI*2*R+M)*.85+Math.sin(Math.PI*2*R*2)*.15},Ie=(t,g,_,R)=>{let P=g-_,M=l(g),F;t===0?F=1/(1+Math.pow(Math.max(0,P+.62)/.24,5.2)):t===1?F=1-1/(1+Math.pow(Math.max(0,P+.62)/.24,5.2)):t===2?F=Math.exp(-Math.pow(P/.17,2)):F=1-.86*Math.exp(-Math.pow(P/.14,2));let B=Math.exp(-Math.pow(P/.11,2))*(.35+R*1.05);return d(F*.82+B,0,1.32)*(t===2?.95:1)},te=we.getContext("2d"),ht=Pe.getContext("2d"),mt=ee.getContext("2d"),st=!0,ot=0,se=0,Ot=0,bt={active:!1},it=()=>{let t=te;if(!t)return;let g=we.width,_=we.height;t.clearRect(0,0,g,_);let R=t.createLinearGradient(0,0,g,_);R.addColorStop(0,"#12081f"),R.addColorStop(.52,"#080511"),R.addColorStop(1,"#0c0a1d"),t.fillStyle=R,t.fillRect(0,0,g,_);let P=t.createRadialGradient(g*.5,_*.42,10,g*.5,_*.42,g*.6),M=bt.active?.2+Math.sin(se*6)*.05:.1;P.addColorStop(0,`rgba(244,114,182,${M})`),P.addColorStop(.5,"rgba(126,34,206,0.1)"),P.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=P,t.fillRect(0,0,g,_),t.strokeStyle="rgba(244,114,182,0.1)",t.lineWidth=1;for(let V=40;V<g;V+=55)t.beginPath(),t.moveTo(V,24),t.lineTo(V,176),t.stroke();for(let V=46;V<=134;V+=22)t.beginPath(),t.moveTo(22,V),t.lineTo(g-22,V),t.stroke();let F=$("osc1Wave"),B=$("osc2Wave"),Z=l(T("osc1Pos",.2)),Y=l(T("osc2Pos",.35)),q=l(T("osc1Level",.72)),Q=l(T("osc2Level",.55)),pe=T("cutoff",2200),je=l(T("resonance",.28)),de=$("filterType"),ue=7;for(let V=0;V<ue;V++){let j=V/(ue-1),ve=168+V*28,X=g/2-ve,ie=g/2+ve,ge=48+V*13,le=22+V*5,_e=l(Z+(V-3)*.065+Math.sin(se*.7+V*.8)*.02),Ce=84;t.beginPath();for(let Ee=0;Ee<=Ce;Ee++){let Ke=Ee/Ce,pt=Ae(F,_e,Ke*2+se*(.18+V*.025)+V*.06),H=ge-pt*le*(.72+q*.32),me=X+Ke*(ie-X);Ee===0?t.moveTo(me,H):t.lineTo(me,H)}let fe=t.createLinearGradient(0,ge-le,0,ge+le),Re=.035+j*.12;fe.addColorStop(0,`rgba(244,114,182,${Re*1.5})`),fe.addColorStop(.55,`rgba(168,85,247,${Re})`),fe.addColorStop(1,"rgba(0,0,0,0)"),t.lineTo(ie,ge+le*.5),t.lineTo(X,ge+le*.5),t.closePath(),t.fillStyle=fe,t.fill(),t.beginPath();for(let Ee=0;Ee<=Ce;Ee++){let Ke=Ee/Ce,pt=Ae(F,_e,Ke*2+se*(.18+V*.025)+V*.06),H=ge-pt*le*(.72+q*.32),me=X+Ke*(ie-X);Ee===0?t.moveTo(me,H):t.lineTo(me,H)}t.save(),t.shadowColor=V===ue-1?"#f472b6":"#a855f7",t.shadowBlur=4+j*10,t.strokeStyle=`rgba(${Math.round(167+j*77)},${Math.round(139-j*25)},${Math.round(250-j*6)},${.24+j*.68})`,t.lineWidth=1.1+j*1.7,t.lineJoin="round",t.stroke(),t.restore()}if(Q>.02){let j=g-38,ve=145;t.save(),t.beginPath();for(let X=0;X<=96;X++){let ie=X/96,ge=Ae(B,l(Y+Math.sin(se*.6)*.025),ie*2+se*.35),le=38+ie*(j-38),_e=ve-ge*15*(.5+Q*.5);X===0?t.moveTo(le,_e):t.lineTo(le,_e)}t.shadowColor="#22d3ee",t.shadowBlur=10,t.strokeStyle=`rgba(103,232,249,${.3+Q*.55})`,t.lineWidth=1.6,t.stroke(),t.restore()}let ae=184,oe=40;t.fillStyle="rgba(5,4,12,0.72)",t.fillRect(24,ae,g-48,oe),t.strokeStyle="rgba(34,211,238,0.16)",t.lineWidth=1,t.strokeRect(24.5,ae+.5,g-49,oe-1);for(let V=1;V<4;V++){let j=24+(g-48)*V/4;t.beginPath(),t.moveTo(j,ae),t.lineTo(j,ae+oe),t.stroke()}let We=l(Math.log(Math.max(30,pe)/30)/Math.log(18e3/30)),W=ae+12;t.save(),t.beginPath();for(let V=0;V<=120;V++){let j=V/120,ve=Ie(de,j,We,je),X=24+j*(g-48),ie=W+(1-Math.min(1,ve))*(oe-16);V===0?t.moveTo(X,ie):t.lineTo(X,ie)}t.shadowColor="#22d3ee",t.shadowBlur=9,t.strokeStyle="#67e8f9",t.lineWidth=2,t.stroke(),t.restore();let J=24+We*(g-48);t.strokeStyle="rgba(251,191,36,0.85)",t.lineWidth=1.3,t.beginPath(),t.moveTo(J,ae+3),t.lineTo(J,ae+oe-3),t.stroke(),t.fillStyle="#fbbf24",t.beginPath(),t.arc(J,W+2,3,0,Math.PI*2),t.fill();let lt=(se*.17+.04)%1,wt=24+lt*(g-48),zt=Ie(de,lt,We,je),ct=W+(1-Math.min(1,zt))*(oe-16);t.strokeStyle="rgba(103,232,249,0.22)",t.lineWidth=1,t.beginPath(),t.moveTo(wt,ae+3),t.lineTo(wt,ae+oe-3),t.stroke(),t.save(),t.shadowColor="#f0abfc",t.shadowBlur=10,t.fillStyle="#f5d0fe",t.beginPath(),t.arc(wt,ct,3.4+Math.sin(se*5)*.8,0,Math.PI*2),t.fill(),t.restore(),t.font='700 13px "Space Grotesk", system-ui, sans-serif',t.textBaseline="top",t.textAlign="left",t.fillStyle="#f9a8d4",t.fillText("SERUMWAVE \xB7 3D WAVETABLE",24,10),t.font='700 10px "JetBrains Mono", ui-monospace, monospace',t.textAlign="right",t.fillStyle="#67e8f9",t.fillText(`${A("osc1Wave","TABLE").toUpperCase()} ${Math.round(Z*100)}% + ${A("osc2Wave","TABLE").toUpperCase()} ${Math.round(Y*100)}%`,g-24,12),t.textAlign="left",t.fillStyle="#fbbf24",t.fillText(`FILTER ${A("filterType","LP").toUpperCase()} \xB7 ${b(pe)} \xB7 RES ${Math.round(je*100)}%`,32,ae+4),t.textAlign="right",t.fillStyle="#8ee8f5",t.fillText(`${bt.active?"\u25CF VOICE ACTIVE":"\u25CB READY \xB7 MIDI IN"}`,g-32,ae+4)},Wt=()=>{let t=ht;if(!t)return;let g=Pe.width,_=Pe.height;t.clearRect(0,0,g,_);let R=t.createLinearGradient(0,0,g,_);R.addColorStop(0,"#0c0718"),R.addColorStop(1,"#0d0b1c"),t.fillStyle=R,t.fillRect(0,0,g,_);let P=[["HYPER",l(T("fxHyper",.32)),"#c084fc"],["DIST",l(T("fxDist",.12)),"#fb923c"],["CHORUS",l(T("fxChorus",.26)),"#22d3ee"],["REVERB",l(T("fxReverb",.24)),"#818cf8"]],M=[74,198,322,446],F=58;t.strokeStyle="rgba(255,255,255,0.08)",t.lineWidth=1,t.beginPath(),t.moveTo(24,F),t.lineTo(g-24,F),t.stroke();for(let B=0;B<P.length;B++){let[Z,Y,q]=P[B],Q=M[B],pe=32;B>0&&(t.strokeStyle="rgba(244,114,182,0.25)",t.beginPath(),t.moveTo(M[B-1]+14,F),t.lineTo(Q-14,F),t.stroke());let je=.55+.45*Math.sin(se*(2+B*.7)+B);t.save(),t.shadowColor=q,t.shadowBlur=10+Y*18,t.strokeStyle=q,t.lineWidth=2+Y*2,t.beginPath(),t.arc(Q,F,pe,0,Math.PI*2),t.stroke(),t.restore();let de=t.createRadialGradient(Q,F,0,Q,F,pe*.85);de.addColorStop(0,`${q}44`),de.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=de,t.beginPath(),t.arc(Q,F,pe*.78*(.82+Y*.18),0,Math.PI*2),t.fill(),t.fillStyle="rgba(255,255,255,0.85)",t.beginPath(),t.arc(Q+Math.cos(se*2+B)*12,F+Math.sin(se*2.4+B)*12,2.2+Y*2.2,0,Math.PI*2),t.fill(),t.font='700 10px "JetBrains Mono", ui-monospace, monospace',t.textAlign="center",t.textBaseline="top",t.fillStyle=q,t.fillText(Z,Q,F+pe+6),t.fillStyle="rgba(253,242,248,0.8)",t.fillText(`${Math.round(Y*100)}%`,Q,F+pe+17)}t.textAlign="left",t.fillStyle="#f9a8d4",t.font='700 12px "Space Grotesk", system-ui, sans-serif',t.textBaseline="top",t.fillText("FX CHAIN \xB7 LIVE",16,8)},$t=()=>{let t=mt;if(!t)return;let g=ee.width,_=ee.height;t.clearRect(0,0,g,_);let R=t.createLinearGradient(0,0,g,_);R.addColorStop(0,"#0c0717"),R.addColorStop(1,"#0a0a1a"),t.fillStyle=R,t.fillRect(0,0,g,_);let P=m[ce];t.strokeStyle="rgba(255,255,255,0.07)",t.lineWidth=1;for(let W=1;W<8;W++){let J=g/8*W;t.beginPath(),t.moveTo(J,28),t.lineTo(J,_-18),t.stroke()}for(let W=1;W<4;W++){let J=28+(_-46)*W/4;t.beginPath(),t.moveTo(16,J),t.lineTo(g-16,J),t.stroke()}let M=28+(_-46)*.5;t.strokeStyle="rgba(255,255,255,0.16)",t.beginPath(),t.moveTo(16,M),t.lineTo(g-16,M),t.stroke();let F=Ue[ce],B=l(T(`lfo${ce+1}Depth`,.25)),Z=Math.max(.08,...F.map(W=>Math.abs(W))),Y=(_-46)*.43,q=F.map((W,J)=>({x:18+J/15*(g-36),y:M-W/Z*B*Y}));t.beginPath(),q.forEach((W,J)=>J===0?t.moveTo(W.x,W.y):t.lineTo(W.x,W.y)),t.lineTo(q[q.length-1].x,M),t.lineTo(q[0].x,M),t.closePath();let Q=t.createLinearGradient(0,M-Y,0,M+Y);Q.addColorStop(0,`${P}40`),Q.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=Q,t.fill(),t.save(),t.shadowColor=P,t.shadowBlur=12,t.strokeStyle=P,t.lineWidth=2.4,t.lineJoin="round",t.beginPath(),q.forEach((W,J)=>J===0?t.moveTo(W.x,W.y):t.lineTo(W.x,W.y)),t.stroke(),t.restore(),q.forEach((W,J)=>{let lt=J===0||J===q.length-1;t.fillStyle=lt?"#fff7fb":P,t.beginPath(),t.arc(W.x,W.y,3.4,0,Math.PI*2),t.fill()});let pe=18+se*.22%1*(g-36),de=(pe-18)/(g-36)*15,ue=Math.floor(de),ae=Math.min(15,ue+1),oe=de-ue,We=q[ue].y+(q[ae].y-q[ue].y)*oe;t.fillStyle="#fff",t.beginPath(),t.arc(pe,We,4.2,0,Math.PI*2),t.fill(),t.font='700 13px "Space Grotesk", system-ui, sans-serif',t.textAlign="left",t.textBaseline="top",t.fillStyle=P,t.fillText(`LFO ${ce+1} SHAPE \xB7 DRAG POINTS`,18,9),t.font='700 10px "JetBrains Mono", ui-monospace, monospace',t.textAlign="right",t.fillStyle="#fce7f3",t.fillText(`RATE ${A(`lfo${ce+1}Rate`,"\u2014")} \xB7 TARGET ${A(`lfo${ce+1}Target`,"\u2014").toUpperCase()} \xB7 DEPTH ${Math.round(B*100)}%`,g-18,10)},ye=null,Oe=t=>{let g=ee.getBoundingClientRect(),_=l((t.clientX-g.left)/Math.max(1,g.width)),R=l((t.clientY-g.top)/Math.max(1,g.height));return{idx:Math.round(_*15),val:d(1-R*2.15,-1,1)}},Et=t=>{let g=Oe(t),_=Ue[ce];_[g.idx]=g.val;let R=Math.max(.08,..._.map(M=>Math.abs(M))),P=y.get(`lfo${ce+1}Depth`);P&&P.setValue(l(R),!0),Te()};ee.addEventListener("pointerdown",t=>{ye=t.pointerId;try{ee.setPointerCapture(t.pointerId)}catch{}Et(t),t.preventDefault()}),ee.addEventListener("pointermove",t=>{ye===t.pointerId&&(Et(t),t.preventDefault())});let Mt=t=>{ye===t.pointerId&&(ye=null)};ee.addEventListener("pointerup",Mt),ee.addEventListener("pointercancel",Mt),Te();let qe=()=>{if(st){se+=.016;try{let t=typeof r.getMeterState=="function"?r.getMeterState():null;t&&typeof t=="object"&&(bt=t)}catch{}Ne===0?it():Ne===1?Wt():$t(),Ot++%12===0&&Te(),ot=requestAnimationFrame(qe)}};return ot=requestAnimationFrame(qe),h.disconnectGui=()=>{st=!1,cancelAnimationFrame(ot),r.removeEventListener("wam-automation",Fe)},h}destroyGui(r){r&&typeof r.disconnectGui=="function"&&r.disconnectGui(),r&&typeof r.remove=="function"&&r.remove()}};export{Yt as default};
