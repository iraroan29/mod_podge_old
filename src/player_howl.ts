import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Class References
// ---------------------------------------------------------

const AsmCSharp      = Il2Cpp.domain.assembly("Assembly-CSharp");
const howl           = AsmCSharp.image.class("Player_Howl");
const PhotonView     = AsmCSharp.image.class("PhotonView");
const PhotonPlayer   = AsmCSharp.image.class("PhotonPlayer");

const Unity          = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const GameObject     = Unity.image.class("UnityEngine.GameObject");
const Vector3        = Unity.image.class("UnityEngine.Vector3");
const SendMsgOptions = Unity.image.class("UnityEngine.SendMessageOptions");

// ---------------------------------------------------------
// Data Types
// ---------------------------------------------------------

const SystemObject = Il2Cpp.corlib.class("System.Object");

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookSearchFamily();
}

export let howling: boolean;

// ---------------------------------------------------------
// Hook: Player_Howl.Search_Family
// ---------------------------------------------------------

function hookSearchFamily() {
    const search = howl.method("Search_Family");

    search.implementation = function () {

        // Find all wolves
        const wolves = GameObject
            .method("FindGameObjectsWithTag")
            .invoke(Il2Cpp.string("EnemyWolf")) as Il2Cpp.Array;

        // Find local player
        const me = GameObject
            .method("FindWithTag")
            .invoke(Il2Cpp.string("Player")) as Il2Cpp.Object;

        if (!me) return;

        // Optional chat input object
        const chatInput = GameObject
            .method("Find")
            .invoke(Il2Cpp.string("Chat Input")) as Il2Cpp.Object;

        // Loop wolves
        for (let i = 0; i < wolves.length; i++) {

            const wolf = wolves.get(i) as Il2Cpp.Object;

            // Wolf PhotonView
            const wolfView = wolf
                .method<Il2Cpp.Object>("GetComponent")
                .inflate(PhotonView)
                .invoke();

            // My PhotonView
            const myView = this.field("_PhotonView").value as Il2Cpp.Object;

            // Get my position
            const myPos = ((
                me.method("get_gameObject").invoke() as Il2Cpp.Object
            ).method("get_transform").invoke() as Il2Cpp.Object
            ).method("get_position").invoke() as Il2Cpp.Object;

            // Build Vector3 param
            const vec = Vector3.alloc().unbox();
            vec.field("x").value = myPos.field("x").value as number;
            vec.field("y").value = (myPos.field("y").value as number) * 10;
            vec.field("z").value = myPos.field("z").value as number;

            const boxedVec = vec.box();
            const paramArray = Il2Cpp.array(SystemObject, [boxedVec]);


            // RPC: Net_Call_ON
            // howling = true;
            myView
                .method("RPC")
                .overload("System.String", "PhotonPlayer", "System.Object[]")
                .invoke(
                    Il2Cpp.string("Net_Call_ON"),
                    wolfView.method<Il2Cpp.Object>("get_owner").invoke(),
                    paramArray
                );

            // Send howl message to chat input
            if (chatInput) {
                const ownerId = wolfView.field("ownerId").value as number;
                const player = PhotonPlayer.method("Find").invoke(ownerId) as Il2Cpp.Object;

                chatInput
                    .method("SendMessage")
                    .overload("System.String", "System.Object", "UnityEngine.SendMessageOptions")
                    .invoke(
                        Il2Cpp.string("Send_Howl_Message"),
                        player,
                        SendMsgOptions.field("DontRequireReceiver").value
                    );
            }
            // howling = false;
        }
    };
}