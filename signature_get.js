require('./mod.js')
require('./signature源码')


var crypto_js = require('crypto-js')


//7717334441437301539
function get_sign(roomid){
    var o = `live_id=1,aid=6383,version_code=180800,webcast_sdk_version=1.0.15,room_id=${roomid},sub_room_id=,sub_channel_id=,did_rule=3,user_unique_id=7717573345101956659,device_platform=web,device_type=,ac=,identity=audience`
    var a = crypto_js.MD5(o).toString();

    return window.loader({
                "X-MS-STUB": a
    })
}
// var id = '7717334441437301539'
//
// console.log(get_sign(id))