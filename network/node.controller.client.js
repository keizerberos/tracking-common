//const { TcpClient } = require("./tcp.client.js");
//const { TcpClientManager } = require("./tcp.client.manager");
const { WSClientManager } = require("./ws.client.manager.js");
const fs = require('fs');

class NodeControllerClient{
	constructor({host,port,type}){
		//this.nodeTcpClientManager = new TcpClientManager({ host: process.env.GATEWAY_PARSER_HOST, port: process.env.GATEWAY_PARSER_PORT, mode: 'enocodeUuid' });		
		this.wsClientManager = new WSClientManager({host,port});
		this.uuid = process.env.UUID;
		this.info = {
			uuid: this.uuid,
			type: type,
			address: ""
		};
		this.devices = [];
	}

	on(ev,fn){
		if (this.events[ev]==null)
				this.events[ev] = [];
		this.events[ev].push(fn);
	}
	emit(ev,...args){
		if(this.events[ev]==undefined) return;
		this.events[ev].forEach(fn => fn(...args));
	}
	newDevice(device){
		console.log("newDevice", device.get());
		this.wsClientManager.socket.emit("device.new", this.uuid, device.get());
	}
	setDevices(_devices){
		this.devices = _devices;
	}	
	sendAllDevices(){
		this.wsClientManager.socket.emit("devices.all",uuid, self.devices.map(d=>d.get()));
	}
	start(){
		const self = this;
		const wsClientManager = self.wsClientManager;
		//const emit = this.emit;
		wsClientManager.on('COM',(socket, uuid, data)=>{			
			socket.emit("node.info",uuid, self.getInfo());	
			socket.emit("devices.all",uuid, self.devices.map(d=>d.get()));
		});
		wsClientManager.on('devices',(socket, uuid, data)=>{
			socket.emit("devices.all",uuid, self.devices.map(d=>d.get()));
		});
		wsClientManager.start();
	}
	getInfo(){
		return this.info;
	}
}

module.exports = { NodeControllerClient }