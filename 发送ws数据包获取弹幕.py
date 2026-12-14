import re
import execjs
import requests
from flask import Response
from streamlit.testing.v1.element_tree import ChatMessage
from websocket import WebSocketApp
from douyin_pb2 import PushFrame,Response,ChatMessage
import gzip
from loguru import logger

from streamlit.testing.v1.element_tree import ChatMessage as StreamlitChatMessage

#bd_sso_hi3jfd=QWXGRb3GWZramUIGJptCj1Fjix%2BysCwgkQh2gQ%3D%3D; Domain=bytegecko.com; Max-Age=31536000; Path=/; HttpOnly; Secure; SameSite=None

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36'
}

def on_message(ws, message):
    frame = PushFrame()
    frame.ParseFromString(message)
    #print(f'{ws} - 收到消息: {message}')
    #print(frame)

    #payload解压缩并反序列化
    source_code = gzip.decompress(frame.payload)
    response = Response()
    response.ParseFromString(source_code)
    #print(response)

    if response.need_ack:
        new_frame = PushFrame()
        new_frame.payload_type = 'ack'
        new_frame.LogID = frame.LogID
        #序列化发给服务器
        ws.send(new_frame.SerializeToString())

    for item in response.messages:

        if item.method != 'WebcastChatMessage':
            continue

        message = ChatMessage()

        message.ParseFromString(item.payload)
        info = f'[{message.user.nickName}]: {message.content}'
        logger.info(info)

def on_error(ws, error):
    print(f'{ws} - 发生错误: {error}')


def on_close(ws, close_status_code, close_msg):
    print(f'{ws} - 连接关闭: 状态码={close_status_code}, 关闭信息={close_msg}')


def on_open(ws):
    print('ws 服务器已连接...')

def get_cookie_id(roomurl):
    response = requests.get(url=roomurl, headers=headers)
    roomid = re.findall(r'\\"roomId\\":\\"(\d+)\\"', response.text)[0]
    cookie = response.cookies.get_dict().get('ttwid')
    #cookies = response.cookies.get_dict()
    return roomid,cookie

def get_sign(idroom):
    sign = execjs.compile(open('./signature_get.js',encoding='utf-8').read()).call('get_sign', idroom)
    return sign.get('X-Bogus')

# print(get_cookie_id(url))
# print(get_sign(get_cookie_id(url)))

def main():
    url = 'https://live.douyin.com/578402682320'
    roomid, cookie = get_cookie_id(url)
    sign = get_sign(roomid)

    wss_url = f'wss://webcast100-ws-web-hl.douyin.com/webcast/im/push/v2/?app_name=douyin_web&version_code=180800&webcast_sdk_version=1.0.15&update_version_code=1.0.15&compress=gzip&device_platform=web&cookie_enabled=true&screen_width=1494&screen_height=934&browser_language=zh-CN&browser_platform=Win32&browser_name=Mozilla&browser_version=5.0%20(Windows%20NT%2010.0;%20Win64;%20x64)%20AppleWebKit/537.36%20(KHTML,%20like%20Gecko)%20Chrome/158.0.0.0%20Safari/537.36&browser_online=true&tz_name=Asia/Shanghai&cursor=t-1796896885683_r-7717613355359561551_d-7717613260869992449_u-1_h-7717613163173328678&internal_ext=internal_src:dim|wss_push_room_id:7717334441437301539|wss_push_did:7717573345101956659|first_req_ms:1796896885577|fetch_time:1796896885683|seq:1|wss_info:0-1796896885683-0-0|wrds_v:7717613355359275263&host=https://live.douyin.com&aid=6383&live_id=1&did_rule=3&endpoint=live_pc&support_wrds=1&user_unique_id=7717573345101956659&im_path=/webcast/im/fetch/&identity=audience&need_persist_msg_count=15&insert_task_id=&live_reason=&room_id={roomid}&heartbeatDuration=0&signature={sign}'
    ws = WebSocketApp(
        url= wss_url,
        cookie=f'ttwid={cookie}',
        on_open=on_open,
        on_message=on_message,
        on_error=on_error,
        on_close=on_close
    )
    ws.run_forever()
if __name__ == '__main__':
    main()