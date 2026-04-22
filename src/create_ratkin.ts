import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp = Il2Cpp.domain.assembly("Assembly-CSharp").image;

const createratkin = AsmCSharp.class("Create_Ratkin");
const ratkin = AsmCSharp.class("Ratkin");


// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookCreatStart();
    hookCreat();
    hookUpdate();
}

function hookCreatStart(){
    const createStart = createratkin.method("Create_Start");
    createStart.implementation = function(hour){
        // do not create
    }
}

function hookCreat(){
    const create = createratkin.method("Create");
    create.implementation = function(time){
        // do not create
    }
}

function hookUpdate(){
    const update = ratkin.method("Update");
    update.implementation = function(){
        this.field("health").value = -1;
        this.method<void>("Damage").invoke(1);
    }
}
