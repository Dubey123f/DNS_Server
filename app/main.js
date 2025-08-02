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

// function buildAnswer(domain, ip) {
//   const nameParts = domain.split(".");
//   const nameBufferParts = nameParts.map((label) => {
//     const buf = Buffer.from(label, "ascii");
//     return Buffer.concat([Buffer.from([buf.length]), buf]);
//   });
//   const name = Buffer.concat([...nameBufferParts, Buffer.from([0x00])]);

//   const answer = Buffer.alloc(16);
//   name.copy(answer, 0); // not a pointer, full name
//   answer.writeUInt16BE(1, name.length); // TYPE A
//   answer.writeUInt16BE(1, name.length + 2); // CLASS IN
//   answer.writeUInt32BE(60, name.length + 4); // TTL
//   answer.writeUInt16BE(4, name.length + 8); // RDLENGTH

//   ip.split(".").forEach((octet, i) => {
//     answer[name.length + 10 + i] = parseInt(octet);
//   });

//   return Buffer.concat([
//     name,
//     answer.slice(name.length, name.length + 12),
//     answer.slice(name.length + 12, name.length + 16),
//   ]);
// }

// server.on("message", (msg, rinfo) => {
//   const transactionID = msg.slice(0, 2);
//   const flags = 0x8180;
//   const qdcount = msg.readUInt16BE(4);

//   let offset = 12;
//   const questions = [];
//   const questionBuffers = [];

//   for (let i = 0; i < qdcount; i++) {
//     const { name, newOffset } = parseDomainName(msg, offset);
//     const qname = msg.slice(offset, newOffset);
//     const qtype = msg.slice(newOffset, newOffset + 2);
//     const qclass = msg.slice(newOffset + 2, newOffset + 4);
//     questionBuffers.push(Buffer.concat([qname, qtype, qclass]));
//     questions.push(name);
//     offset = newOffset + 4;
//   }

//   const answers = questions.map((q, i) => buildAnswer(q, `192.0.2.${i + 1}`));

//   const header = Buffer.alloc(12);
//   transactionID.copy(header, 0);
//   header.writeUInt16BE(flags, 2);
//   header.writeUInt16BE(qdcount, 4);
//   header.writeUInt16BE(answers.length, 6); // ANCOUNT
//   header.writeUInt16BE(0, 8); // NSCOUNT
//   header.writeUInt16BE(0, 10); // ARCOUNT

//   const response = Buffer.concat([
//     header,
//     ...questionBuffers,
//     ...answers,
//   ]);

//   server.send(response, rinfo.port, rinfo.address);
// });

// server.bind(2053, () => {
//   console.log("✅ DNS server running on port 2053");
// });

class DnsQuestion {
    qclass = 1;
    qname = "";
    qtype = 1;

    constructor(params) {
        if (params) this.initFromParams(params);
    }

    initFromBuffer(buf, bufOffset = 0) {
        const qnameFragments = [];

        let length = buf.readUInt8(bufOffset);
        let start = bufOffset + 1;

        while (length !== 0) {
            if (length >> 6 === 0b11) {
                // Handle compression pointer
                bufOffset = buf.readUInt16BE(bufOffset) & 0x3FFF;
                length = buf.readUInt8(bufOffset);
                start = bufOffset + 1;
            }

            const fragment = buf.subarray(start, start + length);
            qnameFragments.push(fragment.toString());
            bufOffset = start + length;
            length = buf.readUInt8(bufOffset);
            start = bufOffset + 1;
        }

        this.qname = qnameFragments.join(".");
        bufOffset += 1;
        this.qtype = buf.readUInt16BE(bufOffset);
        this.qclass = buf.readUInt16BE(bufOffset + 2);

        return this;
    }

    initFromParams(params) {
        const { qname = "", qtype = 1, qclass = 1 } = params;
        this.qname = qname;
        this.qtype = qtype;
        this.qclass = qclass;
    }

    getBufferLength() {
        // For example, www.google.com = 3 labels = 3 length bytes + label lengths
        const labels = this.qname.split(".");
        let length = 0;

        for (const label of labels) {
            length += 1 + label.length; // 1 for length byte + label length
        }

        return length + 1 + 2 + 2; // +1 for null terminator, +2 type, +2 class
    }

    toBuffer() {
        const buf = Buffer.alloc(this.getBufferLength());
        this.toExistingBuffer(buf);
        return buf;
    }

    toExistingBuffer(buf, offset = 0) {
        const qnameFragments = this.qname.split(".");

        for (const fragment of qnameFragments) {
            buf.writeUInt8(fragment.length, offset);
            buf.write(fragment, offset + 1);
            offset += 1 + fragment.length;
        }

        // Write 0x00 terminator
        buf.writeUInt8(0, offset);
        offset += 1;

        // Write qtype (2 bytes)
        buf.writeUInt16BE(this.qtype, offset);
        offset += 2;

        // Write qclass (2 bytes) - FIXED!
        buf.writeUInt16BE(this.qclass, offset);
        offset += 2;

        return buf;
    }
}

module.exports.DnsQuestion = DnsQuestion;
