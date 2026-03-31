const fs = require('fs');
const path = require('path');

class ReflectData {
    constructor({ pathName, name, format = "json", autoload = true, keyValue = true, isServer=false}) {
        const self = this;
        this.path = pathName;
        this.name = name;
        this.autoload = autoload;
        this.format = format;
        this.data = null;
        if (format == "json")
            this.data = {};            
        if (!fs.existsSync(this.path)){            
            fs.mkdirSync(this.path);
        }
        if(autoload)
            this.load();

        if (keyValue){
            this.put = (key,value) => { if (self.data[key]!=value) self.reply(); self.data[key] = value; }
            this.get = (key) => self.data[key];
        }else{
            this.put = (data) => self.data = data;
            this.get = () => self.data;
        }        
    }
    setSocket(socket){
        this.socket = socket;
    }
    reflect(message){
        if (self.format == 'json'){
            if ( Array.isArray(message.data) ){
                message.data.forEach(el=>{
                    Object.keys(el).forEach(k=>{
                        self.data[k] =el[k];
                    });
                });
            }else{
                Object.keys(message.data).forEach(k=>{
                    self.data[k] = message.data[k];
                });
            }
        }
    }
    project(){
        const data = {
            a : "_REF",
            d : self.data,
            f : self.format,
            n : self.name,
            p : self.path,
        }
        this.socket.write(JSON.stringify(json));
    }
    load() {
        const self = this;
        const filePath = path.join(self.path, self.name);
        if (fs.existsSync(filePath)){
            const content = fs.readFileSync(filePath);
            if (self.format == 'json'){
                try{ 
                    const contentJson = JSON.parse(content);
                    self.data = contentJson;
                    return self.data;
                }catch(e){
                    return JSON.parse("{}");
                }
            }else{
                return content; 
            }
        }else{
            self.save();
            return null;
        }
    }
    save() {
        const self = this;
        const filePath = path.join(self.path, self.name);        
        if (!fs.existsSync(self.path)){            
            fs.mkdirSync(self.path);
        }
        console.log("saved",self.data)
        if (self.format == 'json')
            fs.writeFileSync(filePath, JSON.stringify(self.data));
        else
            fs.writeFileSync(filePath, self.data);
    }

}

module.exports = { ReflectData };