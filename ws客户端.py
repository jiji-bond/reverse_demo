import websocket  # pip install websocket-client
import threading

# 创建一个锁来同步输出
reply_arrived = threading.Event()


def on_message(_, message):
    print(f"\n收到消息: {message}")
    reply_arrived.set()


def on_error(_, error):
    print(f"\n发生错误: {error}")


def on_close(_, close_status_code, close_msg):
    print(f"\n连接关闭: 状态码={close_status_code}, 原因={close_msg}")


def on_open(ws_obj):
    print("WebSocket 连接已建立")

    def send_messages():
        try:
            while True:
                message = input()  # 直接读取输入
                if message.lower() == 'exit':
                    ws_obj.close()
                    break
                #将信号置为true
                reply_arrived.clear()
                ws_obj.send(message)
                print(f"发送消息: {message}")
                #等待下一条数据回显，防止顺序乱掉，如果服务端没有回显，则3秒后继续执行
                reply_arrived.wait(timeout=3)
        except Exception as e:
            print(f"\n发送消息时出错: {e}")
            print("请输入要发送的消息 (输入 'exit' 退出): ", end="", flush=True)

    threading.Thread(target=send_messages, daemon=True).start()


if __name__ == "__main__":
    websocket_url = "ws://localhost:8765"
    ws = websocket.WebSocketApp(
        websocket_url,
        header={},  # 在web中可能需要携带header头
        cookie='',  # 在web中需要携带cookie信息, 并且需要注意浏览器直接看套接字不显示cookie信息
        on_open=on_open,
        on_message=on_message,
        on_error=on_error,
        on_close=on_close
    )
    ws.run_forever()
