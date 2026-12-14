import asyncio
import websockets
from websockets import exceptions

async def send_message(ws):
    print('客户端连接成功')
    try:
        async for message in ws:
            print(f'客户端消息：{message}')
            await ws.send(f'服务器回显消息{message}')
            print(f'回显成功')
    except exceptions.ConnectionClosed:
        print('客户端断开')

async def main():
    server = await websockets.serve(send_message, 'localhost', 8765)
    print('websocket服务启动成功==ws://localhost:8765/')
    await server.wait_closed()

if __name__ == '__main__':
    asyncio.run(main())