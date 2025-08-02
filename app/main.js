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
// const dgram = require('dgram');
// const server = dgram.createSocket('udp4');

// server.on('message', (msg, rinfo) => {
//   const requestId = msg.readUInt16BE(0);         // 2 bytes for ID
//   const questionSection = msg.slice(12);         // rest is the question section

//   const response = Buffer.alloc(12 + questionSection.length); // Header + Question

//   // Write Header
//   response.writeUInt16BE(requestId, 0);    // ID
//   response.writeUInt16BE(0x8000, 2);       // Flags: QR=1, all others 0
//   response.writeUInt16BE(1, 4);            // QDCOUNT = 1 ✅
//   response.writeUInt16BE(0, 6);            // ANCOUNT
//   response.writeUInt16BE(0, 8);            // NSCOUNT
//   response.writeUInt16BE(0, 10);           // ARCOUNT

//   // Copy the question section into the response
//   questionSection.copy(response, 12);      // copy from msg to response at offset 12

//   server.send(response, 0, response.length, rinfo.port, rinfo.address);
// });

// server.on('listening', () => {
//   const address = server.address();
//   console.log(`DNS server listening on ${address.address}:${address.port}`);
// });

// server.bind(2053);

// const dgram = require('dgram');
// const server = dgram.createSocket('udp4');

// const PORT = 2053;
// const HOST = '0.0.0.0';

// server.on('message', (msg, rinfo) => {
//   const transactionId = msg.slice(0, 2); // should be \x04\xd2 (1234)

//   const flags = Buffer.from([0x81, 0x80]); // QR=1 (response), OpCode=0, AA=1, TC=0, RD=1, RA=1
//   const qdcount = msg.slice(4, 6); // keep the same
//   const ancount = Buffer.from([0x00, 0x01]); // 1 answer
//   const nscount = Buffer.from([0x00, 0x00]);
//   const arcount = Buffer.from([0x00, 0x00]);

//   const header = Buffer.concat([transactionId, flags, qdcount, ancount, nscount, arcount]);

//   // Extract question
//   let offset = 12;
//   while (msg[offset] !== 0x00) offset++; // scan to end of domain
//   const questionEnd = offset + 5; // skip null byte + QTYPE (2) + QCLASS (2)
//   const question = msg.slice(12, questionEnd + 1);

//   // Answer section
//   const name = Buffer.from([0x0c, ...Buffer.from('codecrafters'), 0x02, ...Buffer.from('io'), 0x00]); // label encoded
//   const type = Buffer.from([0x00, 0x01]); // A record
//   const recordClass = Buffer.from([0x00, 0x01]); // IN
//   const ttl = Buffer.from([0x00, 0x00, 0x00, 0x3c]); // TTL = 60
//   const rdlength = Buffer.from([0x00, 0x04]); // length of RDATA
//   const rdata = Buffer.from([8, 8, 8, 8]); // 8.8.8.8

//   const answer = Buffer.concat([name, type, recordClass, ttl, rdlength, rdata]);

//   const response = Buffer.concat([header, question, answer]);

//   server.send(response, rinfo.port, rinfo.address, () => {
//     console.log(`Responded to ${rinfo.address}:${rinfo.port}`);
//   });
// });

// server.on('listening', () => {
//   console.log(`DNS Server running at ${HOST}:${PORT}`);
// });

// server.bind(PORT, HOST);


// const dgram = require('dgram');
// const server = dgram.createSocket('udp4');

// server.on('message', (msg, rinfo) => {
//   const id = msg.readUInt16BE(0);
//   const flags = msg.readUInt16BE(2);
//   const qdcount = msg.readUInt16BE(4);

// const qr = 1 << 15; // Response
// const rd = flags & (1 << 8); // Recursion desired
// const opcode = flags & 0x7800; // Copy opcode bits
// const rcodeNotImplemented = 4; // binary: 0000 0000 0000 0100
// const responseFlags = qr | opcode | rd | rcodeNotImplemented;

//   // Extract question section
//   let offset = 12;
//   while (msg[offset] !== 0) offset++; // skip QNAME
//   offset += 5; // null byte + QTYPE (2) + QCLASS (2)

//   // Copy question + header into response
//   const response = Buffer.alloc(offset + 16); // 16 bytes for answer
//   msg.copy(response, 0, 0, offset); // Copy header + question

//   // Write header
//   response.writeUInt16BE(id, 0);
//   response.writeUInt16BE(responseFlags, 2);
//   response.writeUInt16BE(1, 4); // QDCOUNT
//   response.writeUInt16BE(1, 6); // ANCOUNT
//   response.writeUInt16BE(0, 8); // NSCOUNT
//   response.writeUInt16BE(0, 10); // ARCOUNT

//   // Write answer (name as pointer to question at 0x0c)
//   response.writeUInt16BE(0xc00c, offset);       // NAME (pointer to offset 12)
//   response.writeUInt16BE(1, offset + 2);        // TYPE (A)
//   response.writeUInt16BE(1, offset + 4);        // CLASS (IN)
//   response.writeUInt32BE(300, offset + 6);      // TTL (300 seconds)
//   response.writeUInt16BE(4, offset + 10);       // RDLENGTH
//   response[offset + 12] = 1;                    // 1.2.3.4
//   response[offset + 13] = 2;
//   response[offset + 14] = 3;
//   response[offset + 15] = 4;

//   server.send(response, 0, response.length, rinfo.port, rinfo.address);
// });

// server.bind(2053);
// const dgram = require("dgram");
// const server = dgram.createSocket("udp4");

// function parseDomainName(msg, offset) {
//   let labels = [];
//   let jumped = false;
//   let originalOffset = offset;

//   while (true) {
//     const len = msg[offset];
//     if ((len & 0xc0) === 0xc0) {
//       if (!jumped) originalOffset = offset + 2;
//       const pointer = ((len & 0x3f) << 8) | msg[offset + 1];
//       offset = pointer;
//       jumped = true;
//       continue;
//     }

//     if (len === 0) {
//       if (!jumped) originalOffset = offset + 1;
//       break;
//     }

//     labels.push(msg.slice(offset + 1, offset + 1 + len).toString("ascii"));
//     offset += len + 1;
//   }

//   return { name: labels.join("."), newOffset: originalOffset };
// }

// function buildAnswer(nameOffset, ip) {
//   const answer = Buffer.alloc(16); // fixed 16 bytes
//   answer.writeUInt16BE(0xc000 | nameOffset, 0); // pointer to name
//   answer.writeUInt16BE(1, 2); // TYPE A
//   answer.writeUInt16BE(1, 4); // CLASS IN
//   answer.writeUInt32BE(60, 6); // TTL 60s
//   answer.writeUInt16BE(4, 10); // RDLENGTH
//   ip.split(".").forEach((octet, i) => {
//     answer[12 + i] = parseInt(octet);
//   });
//   return answer;
// }

// server.on("message", (msg, rinfo) => {
//   const transactionID = msg.slice(0, 2);
//   const flags = 0x8180; // standard response, QR=1, AA=1, RCODE=0
//   const qdcount = msg.readUInt16BE(4);

//   let offset = 12;
//   const { newOffset } = parseDomainName(msg, offset);
//   const question = msg.slice(12, newOffset + 4);

//   const nameOffset = 12;
//   const answer1 = buildAnswer(nameOffset, "1.1.1.1");
//   const answer2 = buildAnswer(nameOffset, "8.8.8.8");

//   const header = Buffer.alloc(12);
//   transactionID.copy(header, 0);
//   header.writeUInt16BE(flags, 2);
//   header.writeUInt16BE(qdcount, 4);
//   header.writeUInt16BE(2, 6); // ANCOUNT = 2
//   header.writeUInt16BE(0, 8); // NSCOUNT
//   header.writeUInt16BE(0, 10); // ARCOUNT

//   const response = Buffer.concat([header, question, answer1, answer2]);
//   server.send(response, rinfo.port, rinfo.address);
// });

// server.bind(2053, () => {
//   console.log("✅ DNS server running on port 2053");
// });
const dgram = require("dgram");
const server = dgram.createSocket("udp4");

function parseDomainName(msg, offset) {
  let labels = [];
  let jumped = false;
  let originalOffset = offset;

  while (true) {
    const len = msg[offset];
    if ((len & 0xc0) === 0xc0) {
      if (!jumped) originalOffset = offset + 2;
      const pointer = ((len & 0x3f) << 8) | msg[offset + 1];
      offset = pointer;
      jumped = true;
      continue;
    }

    if (len === 0) {
      if (!jumped) originalOffset = offset + 1;
      break;
    }

    labels.push(msg.slice(offset + 1, offset + 1 + len).toString("ascii"));
    offset += len + 1;
  }

  return { name: labels.join("."), newOffset: originalOffset };
}

function buildAnswer(domain, ip) {
  const nameParts = domain.split(".");
  const nameBufferParts = nameParts.map((label) => {
    const buf = Buffer.from(label, "ascii");
    return Buffer.concat([Buffer.from([buf.length]), buf]);
  });
  const name = Buffer.concat([...nameBufferParts, Buffer.from([0x00])]);

  const answer = Buffer.alloc(16);
  name.copy(answer, 0); // not a pointer, full name
  answer.writeUInt16BE(1, name.length); // TYPE A
  answer.writeUInt16BE(1, name.length + 2); // CLASS IN
  answer.writeUInt32BE(60, name.length + 4); // TTL
  answer.writeUInt16BE(4, name.length + 8); // RDLENGTH

  ip.split(".").forEach((octet, i) => {
    answer[name.length + 10 + i] = parseInt(octet);
  });

  return Buffer.concat([
    name,
    answer.slice(name.length, name.length + 12),
    answer.slice(name.length + 12, name.length + 16),
  ]);
}

server.on("message", (msg, rinfo) => {
  const transactionID = msg.slice(0, 2);
  const flags = 0x8180;
  const qdcount = msg.readUInt16BE(4);

  let offset = 12;
  const questions = [];
  const questionBuffers = [];

  for (let i = 0; i < qdcount; i++) {
    const { name, newOffset } = parseDomainName(msg, offset);
    const qname = msg.slice(offset, newOffset);
    const qtype = msg.slice(newOffset, newOffset + 2);
    const qclass = msg.slice(newOffset + 2, newOffset + 4);
    questionBuffers.push(Buffer.concat([qname, qtype, qclass]));
    questions.push(name);
    offset = newOffset + 4;
  }

  const answers = questions.map((q, i) => buildAnswer(q, `192.0.2.${i + 1}`));

  const header = Buffer.alloc(12);
  transactionID.copy(header, 0);
  header.writeUInt16BE(flags, 2);
  header.writeUInt16BE(qdcount, 4);
  header.writeUInt16BE(answers.length, 6); // ANCOUNT
  header.writeUInt16BE(0, 8); // NSCOUNT
  header.writeUInt16BE(0, 10); // ARCOUNT

  const response = Buffer.concat([
    header,
    ...questionBuffers,
    ...answers,
  ]);

  server.send(response, rinfo.port, rinfo.address);
});

server.bind(2053, () => {
  console.log("✅ DNS server running on port 2053");
});
