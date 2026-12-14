from 抖音弹幕.protobufTest.t_pb2 import Person, Message

"""序列化"""
person = Person()
person.name = '张三'
person.age = 20

person_info = person.SerializeToString()
print('person_info:', person_info)

message = Message()
message.method = 'POST'
message.payload = '你好'

message_info = message.SerializeToString()
print('message_info:', message_info)

# """反序列化"""
# bytes_person = b'\n\x06\xe5\xbc\xa0\xe4\xb8\x89\x10\x14'
# obj = Person()
# obj.ParseFromString(bytes_person)
# print(obj.name)
# print(obj.age)
#
# print('-' * 30)
#
# bytes_message = b'\n\x04POST\x12\x06\xe4\xbd\xa0\xe5\xa5\xbd'
# obj = Message()
# obj.ParseFromString(bytes_message)
# print(obj.method)
# print(obj.payload)
