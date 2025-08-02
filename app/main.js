// const dgram = require("dgram");

// // You can use print statements as follows for debugging, they'll be visible when running tests.
// console.log("Logs from your program will appear here!");

// // Uncomment this block to pass the first stage
// //
// const udpSocket = dgram.createSocket("udp4");
// udpSocket.bind(2053, "127.0.0.1");

// udpSocket.on("message", (buf, rinfo) => {
//   try {
//     const response = Buffer.from("");
//     udpSocket.send(response, rinfo.port, rinfo.address);
//   } catch (e) {
//     console.log(`Error receiving data: ${e}`);
//   }
// });

// udpSocket.on("error", (err) => {
//   console.log(`Error: ${err}`);
// });

// udpSocket.on("listening", () => {
//   const address = udpSocket.address();
//   console.log(`Server listening ${address.address}:${address.port}`);
// });


// const dgram = require('dgram');
// const server = dgram.createSocket('udp4');

// server.on('message', (msg, rinfo) => {
//   const requestId = msg.readUInt16BE(0); // Read the incoming ID from the request

//   const response = Buffer.alloc(12); // DNS header is 12 bytes

//   response.writeUInt16BE(requestId, 0); // Use same ID as request

//   // Flags: 0x8000 (QR=1, OPCODE=0, AA=0, TC=0, RD=0, RA=0, Z=0, RCODE=0)
//   response.writeUInt16BE(0x8000, 2);

//   // QDCOUNT, ANCOUNT, NSCOUNT, ARCOUNT: All zero
//   response.writeUInt16BE(0, 4); // QDCOUNT
//   response.writeUInt16BE(0, 6); // ANCOUNT
//   response.writeUInt16BE(0, 8); // NSCOUNT
//   response.writeUInt16BE(0, 10); // ARCOUNT

//   server.send(response, 0, response.length, rinfo.port, rinfo.address);
// });

// server.on('listening', () => {
//   const address = server.address();
//   console.log(`DNS server listening on ${address.address}:${address.port}`);
// });

// server.bind(2053);
const dgram = require('dgram');
const server = dgram.createSocket('udp4');

server.on('message', (msg, rinfo) => {
  const requestId = msg.readUInt16BE(0); // Read the ID from the request

  const questionSection = msg.slice(12); // Copy question section (rest of the msg)

  const response = Buffer.alloc(12 + questionSection.length); // Header + Question

  // 1. Write Header
  response.writeUInt16BE(requestId, 0);    // ID
  response.writeUInt16BE(0x8000, 2);       // Flags (QR=1)
  response.writeUInt16BE(1, 4);            // QDCOUNT = 1
  response.writeUInt16BE(0, 6);            // ANCOUNT
  response.writeUInt16BE(0, 8);            // NSCOUNT
  response.writeUInt16BE(0, 10);           // ARCOUNT

  // 2. Copy the question section from request to response
  questionSection.copy(response, 12);

  // 3. Send the full response
  server.send(response, 0, response.length, rinfo.port, rinfo.address);
});

server.on('listening', () => {
  const address = server.address();
  console.log(`DNS server listening on ${address.address}:${address.port}`);
});

server.bind(2053);
