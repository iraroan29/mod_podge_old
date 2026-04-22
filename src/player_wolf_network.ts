import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
const PWN       = AsmCSharp.image.class("Player_Wolf_Network");
const PhotonNetwork  = AsmCSharp.image.class("PhotonNetwork");

const Unity     = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const Vector3   = Unity.image.class("UnityEngine.Vector3");
const SendMsgOptions = Unity.image.class("UnityEngine.SendMessageOptions");

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookStart();
    hookPhotonSerialzeView();
    // hookSetScale(); // Changes everyone else's size
}

// ---------------------------------------------------------
// Hook: Player_Wolf_Network.Start
// ---------------------------------------------------------

function hookStart() {
    const start = PWN.method("Start");

    start.implementation = function () {

        // Call original Start
        this.method<void>("Start").invoke();

        // Enable fire effect
        this.field("effect_wolf_fire_flag").value = 1;

        // Tag correction
        const wolf = this as Il2Cpp.Object;

        const tag = wolf
            .method<Il2Cpp.String>("get_tag")
            .invoke()
            .toString()
            .trim();

        const playerTag = Il2Cpp.string("Player").toString().trim();

        // If not the local player, mark as EnemyWolf
        if (tag !== playerTag) {
            wolf.method("set_tag").invoke(Il2Cpp.string("EnemyWolf"));
        }
    };
}


// ---------------------------------------------------------
// Hook: Player_Wolf_Network.OnPhotonSerializeView
// ---------------------------------------------------------

let storeSize = 0;

function hookPhotonSerialzeView() {
    const photonSerializeView = PWN.method("OnPhotonSerializeView");

    photonSerializeView.implementation = function (stream, info) {

        const myPlayer = this.field("controllerScript").value as Il2Cpp.Object;
        const size = myPlayer.field("body_size").value as number;

        const photonPlayer = (info as Il2Cpp.Object).field("sender").value as Il2Cpp.Object;
        const me = PhotonNetwork.method("get_player").invoke() as Il2Cpp.Object;

        if(photonPlayer.method("Equals").overload("PhotonPlayer").invoke(me)){
            this
            .method("SendMessage")
            .overload("System.String", "UnityEngine.SendMessageOptions")
            .invoke(
                Il2Cpp.string("FrostStakes"),
                SendMsgOptions.field("DontRequireReceiver").value
            );
            
            
        }

        // Call original OnPhotonSerializeView
        this.method<void>("OnPhotonSerializeView").invoke(stream, info);
    };
}

function hookSetScale() {
    const setScale = PWN.method("Set_Scale");

    setScale.implementation = function (size) {
        size = 1.2;

        const thisTransform = this.method("get_transform").invoke() as Il2Cpp.Object;
        // Build Vector3 param
        const vec = Vector3.alloc().unbox();
        vec.field("x").value = size;
        vec.field("y").value = size;
        vec.field("z").value = size;

        thisTransform.method("set_localScale").invoke(vec);

        this
            .method("SendMessage")
            .overload("System.String", "UnityEngine.SendMessageOptions")
            .invoke(
                Il2Cpp.string("Set_Effect_Wolf_Fire_Size"),
                SendMsgOptions.field("DontRequireReceiver").value
            );

        // Call original OnPhotonSerializeView
        // this.method<void>("Set_Scale").invoke(size);
    };
}