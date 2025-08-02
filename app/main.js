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
// const dgram = require("dgram");
// const server = dgram.createSocket("udp4");

// server.on("message", (msg, rinfo) => {
//   const transactionId = msg.slice(0, 2);
//   const flags = Buffer.from([0x81, 0x80]); // standard response

//   const qdcount = msg.slice(4, 6);
//   const questions = parseQuestions(msg);
//   const ancountVal = questions.length;
//   const ancount = Buffer.alloc(2);
//   ancount.writeUInt16BE(ancountVal); // correct answer count

//   const nscount = Buffer.from([0x00, 0x00]);
//   const arcount = Buffer.from([0x00, 0x00]);

//   const header = Buffer.concat([
//     transactionId,
//     flags,
//     qdcount,
//     ancount,
//     nscount,
//     arcount,
//   ]);

//   const questionPart = msg.slice(12); // original question section
//   const answers = questions.map((q, i) => buildAnswer(q.name, `192.0.2.${i + 1}`));

//   const response = Buffer.concat([header, questionPart, ...answers]);
//   server.send(response, rinfo.port, rinfo.address);
// });

// function parseQuestions(msg) {
//   let offset = 12;
//   const questions = [];

//   while (offset < msg.length) {
//     const { name, newOffset } = parseName(msg, offset);
//     offset = newOffset;

//     const type = msg.readUInt16BE(offset);
//     const cls = msg.readUInt16BE(offset + 2);
//     offset += 4;

//     questions.push({ name, type, cls });
//   }

//   return questions;
// }

// function parseName(buffer, offset) {
//   const labels = [];
//   let jumped = false;
//   let originalOffset = offset;

//   while (true) {
//     const len = buffer[offset];

//     if ((len & 0xc0) === 0xc0) {
//       const pointer = ((len & 0x3f) << 8) | buffer[offset + 1];
//       offset += 2;
//       const { name: pointedName } = parseName(buffer, pointer);
//       labels.push(pointedName);
//       break;
//     }

//     if (len === 0) {
//       offset++;
//       break;
//     }

//     labels.push(buffer.slice(offset + 1, offset + 1 + len).toString());
//     offset += len + 1;
//   }

//   return {
//     name: labels.join("."),
//     newOffset: offset,
//   };
// }

// function buildAnswer(domain, ip) {
//   const name = Buffer.from([0xc0, 0x0c]); // compression pointer to offset 12
//   const type = Buffer.alloc(2);
//   type.writeUInt16BE(1); // A record

//   const cls = Buffer.alloc(2);
//   cls.writeUInt16BE(1); // IN

//   const ttl = Buffer.alloc(4);
//   ttl.writeUInt32BE(60); // TTL

//   const rdlength = Buffer.alloc(2);
//   rdlength.writeUInt16BE(4); // 4 bytes for IPv4

//   const rdata = Buffer.from(ip.split('.').map(Number));

//   return Buffer.concat([name, type, cls, ttl, rdlength, rdata]);
// }

// server.on("listening", () => {
//   const address = server.address();
//   console.log(`✅ DNS server listening ${address.address}:${address.port}`);
// });

// server.bind(2053);
// const dgram = require("dgram");
// const server = dgram.createSocket("udp4");

// server.on("message", (msg, rinfo) => {
//   const id = msg.readUInt16BE(0);
//   const flagsIn = msg.readUInt16BE(2);
//   const opcode = (flagsIn >> 11) & 0x0F;

//   const qr = 1 << 15;
//   const rd = flagsIn & (1 << 8);
//   const rcode = opcode === 0 ? 0 : 4;
//   const flagsOut = qr | (opcode << 11) | rd | rcode;

//   const qdcount = msg.readUInt16BE(4);
//   let ancount = 0;
//   let answerBuffers = [];
//   let questionSection = Buffer.alloc(0);

//   if (opcode === 0 && qdcount > 0) {
//     const parsed = parseQuestions(msg, qdcount);
//     questionSection = msg.slice(12, parsed.questionsEndOffset);
//     ancount = parsed.names.length;
//     answerBuffers = parsed.names.map((domain, i) =>
//       buildAnswer(domain, `192.0.2.${i + 1}`)
//     );
//   }

//   const header = Buffer.alloc(12);
//   header.writeUInt16BE(id, 0);
//   header.writeUInt16BE(flagsOut, 2);
//   header.writeUInt16BE(qdcount, 4);
//   header.writeUInt16BE(ancount, 6);
//   header.writeUInt16BE(0, 8); // NSCOUNT
//   header.writeUInt16BE(0, 10); // ARCOUNT

//   const response = Buffer.concat([header, questionSection, ...answerBuffers]);
//   server.send(response, rinfo.port, rinfo.address);
// });

// function parseQuestions(buffer, qdcount) {
//   const names = [];
//   let offset = 12;

//   for (let i = 0; i < qdcount; i++) {
//     const { name, newOffset } = parseName(buffer, offset);
//     offset = newOffset;

//     // Always read 4 bytes after name: QTYPE + QCLASS
//     offset += 4;

//     names.push(name);
//   }

//   return { names, questionsEndOffset: offset };
// }

// function parseName(buf, offset) {
//   const labels = [];
//   let jumped = false;
//   let originalOffset = offset;

//   while (true) {
//     const len = buf[offset];
//     if ((len & 0xc0) === 0xc0) {
//       const pointer = ((len & 0x3f) << 8) | buf[offset + 1];
//       if (!jumped) originalOffset = offset + 2;
//       offset = pointer;
//       jumped = true;
//       continue;
//     }
//     if (len === 0) {
//       offset += 1;
//       break;
//     }
//     labels.push(buf.slice(offset + 1, offset + 1 + len).toString());
//     offset += len + 1;
//   }

//   return {
//     name: labels.join("."),
//     newOffset: jumped ? originalOffset : offset,
//   };
// }

// function buildAnswer(domain, ip) {
//   const name = Buffer.from([0xc0, 0x0c]); // pointer to offset 12
//   const type = Buffer.alloc(2); type.writeUInt16BE(1); // A
//   const cls = Buffer.alloc(2); cls.writeUInt16BE(1); // IN
//   const ttl = Buffer.alloc(4); ttl.writeUInt32BE(60);
//   const rdlen = Buffer.alloc(2); rdlen.writeUInt16BE(4);
//   const rdata = Buffer.from(ip.split('.').map(Number));

//   return Buffer.concat([name, type, cls, ttl, rdlen, rdata]);
// }

// server.on("listening", () => {
//   const addr = server.address();
//   console.log(`✅ DNS server listening ${addr.address}:${addr.port}`);
// });

// server.bind(2053);




// const dgram = require('dgram');
// const process = require('process');

// const LOCAL_PORT = 2053;

// const resolverArgIndex = process.argv.indexOf('--resolver');
// if (resolverArgIndex === -1 || resolverArgIndex + 1 >= process.argv.length) {
//   console.error('Usage: ./your_server.js --resolver <ip:port>');
//   process.exit(1);
// }
// const [resolverIP, resolverPort] = process.argv[resolverArgIndex + 1].split(':');

// const server = dgram.createSocket('udp4');

// server.on('message', (msg, rinfo) => {
//   const originalTransactionId = msg.slice(0, 2);
//   const qdcount = msg.readUInt16BE(4);

//   if (qdcount === 1) {
//     forwardAndRespond(msg, rinfo);
//   } else {
//     // Split and forward each question
//     let offset = 12;
//     const questions = [];

//     for (let i = 0; i < qdcount; i++) {
//       let end = offset;
//       while (msg[end] !== 0) {
//         end += msg[end] + 1;
//       }
//       end += 5; // null byte + qtype (2) + qclass (2)
//       const question = msg.slice(offset, end);
//       questions.push(question);
//       offset = end;
//     }

//     // Forward each question separately
//     const queries = questions.map(question => {
//       const transactionId = cryptoRandomId(); // temporary ID
//       const header = Buffer.concat([
//         transactionId,
//         Buffer.from([0x01, 0x00]), // standard query
//         Buffer.from([0x00, 0x01]), // QDCOUNT
//         Buffer.from([0x00, 0x00]), // ANCOUNT
//         Buffer.from([0x00, 0x00]), // NSCOUNT
//         Buffer.from([0x00, 0x00])  // ARCOUNT
//       ]);
//       return Buffer.concat([header, question]);
//     });

//     Promise.all(queries.map(query => queryResolver(query))).then(responses => {
//       // Extract answers and build a unified response
//       const answers = responses.map((res, i) => {
//         const questionLength = questions[i].length;
//         return res.slice(12 + questionLength); // strip header+question
//       });

//       const header = Buffer.concat([
//         originalTransactionId,
//         responses[0].slice(2, 4),                   // use flags from first response
//         msg.slice(4, 6),                            // original QDCOUNT
//         toUInt16Buffer(answers.length),            // new ANCOUNT
//         Buffer.from([0x00, 0x00]),                  // NSCOUNT
//         Buffer.from([0x00, 0x00])                   // ARCOUNT
//       ]);

//       const allAnswers = Buffer.concat(answers);
//       const response = Buffer.concat([header, msg.slice(12, offset), allAnswers]);

//       server.send(response, rinfo.port, rinfo.address);
//     }).catch(err => {
//       console.error('Failed to forward sub-queries:', err);
//     });
//   }
// });

// function forwardAndRespond(query, rinfo) {
//   const forwardSocket = dgram.createSocket('udp4');
//   forwardSocket.send(query, 0, query.length, parseInt(resolverPort), resolverIP, (err) => {
//     if (err) {
//       console.error('Forwarding error:', err);
//       forwardSocket.close();
//     }
//   });

//   forwardSocket.on('message', (resolverResponse) => {
//     server.send(resolverResponse, 0, resolverResponse.length, rinfo.port, rinfo.address, (err) => {
//       if (err) {
//         console.error('Send error:', err);
//       }
//       forwardSocket.close();
//     });
//   });

//   forwardSocket.on('error', (err) => {
//     console.error('Forward socket error:', err);
//     forwardSocket.close();
//   });
// }

// function queryResolver(query) {
//   return new Promise((resolve, reject) => {
//     const socket = dgram.createSocket('udp4');
//     socket.send(query, 0, query.length, parseInt(resolverPort), resolverIP, (err) => {
//       if (err) {
//         socket.close();
//         return reject(err);
//       }
//     });

//     socket.on('message', (msg) => {
//       socket.close();
//       resolve(msg);
//     });

//     socket.on('error', (err) => {
//       socket.close();
//       reject(err);
//     });
//   });
// }

// function cryptoRandomId() {
//   return Buffer.from([
//     Math.floor(Math.random() * 256),
//     Math.floor(Math.random() * 256)
//   ]);
// }

// function toUInt16Buffer(val) {
//   const buf = Buffer.alloc(2);
//   buf.writeUInt16BE(val);
//   return buf;
// }

// server.bind(LOCAL_PORT, () => {
//   console.log(`DNS forwarding server listening on port ${LOCAL_PORT}`);
// });


const dgram = require("dgram");
const { argv } = require("process");

if (argv.length !== 4 || argv[2] !== "--resolver") {
  console.error("Usage: node main.js --resolver <ip:port>");
  process.exit(1);
}

const [resolverIP, resolverPort] = argv[3].split(":");
const RESOLVER_PORT = parseInt(resolverPort);
const RESOLVER_IP = resolverIP;

const udpSocket = dgram.createSocket("udp4");
const forwarderSocket = dgram.createSocket("udp4");

udpSocket.bind(2053, "127.0.0.1");

function parseDomainName(buffer, initialOffset) {
    const labels = [];
    let currentReadOffsetForLabels = initialOffset;
    let bytesConsumedInStream = 0;
    const visitedPointersForLabelGathering = new Set();

    // Phase 1: Determine bytesConsumedInStream (length of the name field in THIS part of the packet)
    let tempOffsetForLengthCalc = initialOffset;
    while (true) {
        if (tempOffsetForLengthCalc >= buffer.length) {
            throw new Error("Buffer overflow while calculating domain name length.");
        }
        const lenOrPtrMarker = buffer.readUInt8(tempOffsetForLengthCalc);

        if ((lenOrPtrMarker & 0xC0) === 0xC0) { // Pointer
            bytesConsumedInStream += 2; // Add 2 for the pointer
            break; // A pointer terminates this name field's contiguous representation
        } else if (lenOrPtrMarker === 0) { // End of name
            bytesConsumedInStream += 1; // Add 1 for the null terminator
            break;
        } else { // A label segment
            if (lenOrPtrMarker > 63) throw new Error(`Label too long: ${lenOrPtrMarker}`);
            bytesConsumedInStream += (1 + lenOrPtrMarker); // Add 1 for length byte + length of label
            tempOffsetForLengthCalc += (1 + lenOrPtrMarker); // Advance to the next segment
        }
    }

    // Phase 2: Gather all labels, following pointers correctly for the full name string.
    currentReadOffsetForLabels = initialOffset; // Reset for label gathering pass
    while (true) {
        if (currentReadOffsetForLabels >= buffer.length) {
            throw new Error("Buffer overflow while gathering labels for domain name.");
        }
        const lenOrPtrMarker = buffer.readUInt8(currentReadOffsetForLabels);

        if ((lenOrPtrMarker & 0xC0) === 0xC0) { // Pointer
            if (visitedPointersForLabelGathering.has(currentReadOffsetForLabels)) {
                throw new Error("Circular pointer detected while parsing domain name labels.");
            }
            visitedPointersForLabelGathering.add(currentReadOffsetForLabels);

            if (currentReadOffsetForLabels + 1 >= buffer.length) {
                 throw new Error("Buffer overflow reading pointer offset.");
            }
            const pointer = ((lenOrPtrMarker & 0x3F) << 8) | buffer.readUInt8(currentReadOffsetForLabels + 1);
            currentReadOffsetForLabels = pointer; // Jump
            continue; 
        } else if (lenOrPtrMarker === 0) { // End of labels
            break;
        } else { // A label
            if (lenOrPtrMarker > 63) throw new Error(`Label too long during label gathering: ${lenOrPtrMarker}`);
            currentReadOffsetForLabels += 1; 
            if (currentReadOffsetForLabels + lenOrPtrMarker > buffer.length) {
                throw new Error("Buffer overflow reading label content.");
            }
            labels.push(buffer.slice(currentReadOffsetForLabels, currentReadOffsetForLabels + lenOrPtrMarker).toString());
            currentReadOffsetForLabels += lenOrPtrMarker; 
        }
    }
    
    return {
        name: labels.join('.'),
        buffer: buildLabelSequence(labels),
        length: bytesConsumedInStream,
    };
}

function buildLabelSequence(labelsArray) {
  const parts = labelsArray.map(label => {
    const len = Buffer.byteLength(label);
    const buf = Buffer.alloc(len + 1);
    buf.writeUInt8(len, 0);
    buf.write(label, 1);
    return buf;
  });
  return Buffer.concat([...parts, Buffer.from([0])]);
}

udpSocket.on("message", async (buf, rinfo) => {
  try {
    const requestId = buf.readUInt16BE(0);
    const flags = buf.readUInt16BE(2);
    const qdcount = buf.readUInt16BE(4);

    const QR = (flags >> 15) & 0x1;
    const OPCODE = (flags >> 11) & 0xF;
    const RD = (flags >> 8) & 0x1;

    if (QR !== 0) { // Not a query packet
        console.log("Received a non-query packet, ignoring.");
        return;
    }

    // Parse the question section to determine its actual length and to gather question details
    // This is needed for echoing the question section and for standard query processing.
    let questionsParseOffset = 12; // Start of question section in buf
    const parsedQuestions = []; // Used only if OPCODE is 0

    for (let i = 0; i < qdcount; i++) {
      if (questionsParseOffset >= buf.length) {
        // This case means qdcount is too high for the buffer length, likely a malformed packet.
        // Sending FORMERR (RCODE=1) would be appropriate, but for this stage, we'll stick to NOTIMP or forwarding.
        throw new Error("Buffer overflow parsing questions based on QDCOUNT.");
      }
      const { name, buffer: nameBuffer, length: nameLength } = parseDomainName(buf, questionsParseOffset);
      questionsParseOffset += nameLength;
      if (questionsParseOffset + 4 > buf.length) { // Need 4 more bytes for QTYPE, QCLASS
          throw new Error("Buffer overflow reading QTYPE/QCLASS.");
      }
      const qtype = buf.readUInt16BE(questionsParseOffset); 
      const qclass = buf.readUInt16BE(questionsParseOffset + 2);
      
      if (OPCODE === 0) { // Only store for forwarding if it's a standard query
          parsedQuestions.push({ name, qtype, qclass, nameBuffer });
      }
      questionsParseOffset += 4; // Advance past QTYPE and QCLASS
    }
    // questionsParseOffset now marks the end of the question section in the input buffer `buf`.
    const originalQuestionSectionBuffer = buf.slice(12, questionsParseOffset);


    if (OPCODE !== 0) { // Handle non-standard Opcodes (e.g., IQUERY, UPDATE, etc.)
      const responseHeader = Buffer.alloc(12);
      responseHeader.writeUInt16BE(requestId, 0); // Echo request ID

      let responseFlags = 0x8000;       // QR = 1 (response)
      responseFlags |= (OPCODE << 11);  // Echo original OPCODE
      if (RD) responseFlags |= (1 << 8); // Echo RD bit
      responseFlags |= (1 << 7);        // RA = 1 (Recursion Available)
      responseFlags |= 4;               // RCODE = 4 (Not Implemented)
      responseHeader.writeUInt16BE(responseFlags, 2);

      responseHeader.writeUInt16BE(qdcount, 4); // Echo original QDCOUNT
      responseHeader.writeUInt16BE(0, 6);       // ANCOUNT = 0
      responseHeader.writeUInt16BE(0, 8);       // NSCOUNT = 0
      responseHeader.writeUInt16BE(0, 10);      // ARCOUNT = 0
      
      const errorResponse = Buffer.concat([responseHeader, originalQuestionSectionBuffer]);
      udpSocket.send(errorResponse, rinfo.port, rinfo.address);
      return; // Processing finished for non-standard OPCODE
    }

    // --- Standard Query (OPCODE === 0) processing continues below ---
    // `parsedQuestions` array is populated.
    // `originalQuestionSectionBuffer` is ready.

    const collectedAnswersBuffers = [];

    for (const q of parsedQuestions) {
      const forwardRequestId = Math.floor(Math.random() * 65536);
      const forwardHeader = Buffer.alloc(12);
      forwardHeader.writeUInt16BE(forwardRequestId, 0);
      forwardHeader.writeUInt16BE(0x0100, 2); // Standard query flags (QR=0, OPCODE=0, RD=1)
      forwardHeader.writeUInt16BE(1, 4);       // QDCOUNT = 1
      forwardHeader.writeUInt16BE(0, 6);       // ANCOUNT = 0
      forwardHeader.writeUInt16BE(0, 8);       // NSCOUNT = 0
      forwardHeader.writeUInt16BE(0, 10);      // ARCOUNT = 0

      const questionSectionForForward = Buffer.alloc(q.nameBuffer.length + 4);
      q.nameBuffer.copy(questionSectionForForward, 0);
      questionSectionForForward.writeUInt16BE(q.qtype, q.nameBuffer.length);
      questionSectionForForward.writeUInt16BE(q.qclass, q.nameBuffer.length + 2);

      const packetToForward = Buffer.concat([forwardHeader, questionSectionForForward]);

      try {
        const resolverResponse = await new Promise((resolve, reject) => {
          let timeoutId = null;
          const onResolverMessage = (msg) => {
            if (msg.readUInt16BE(0) === forwardRequestId) {
                if(timeoutId) clearTimeout(timeoutId);
                forwarderSocket.off("message", onResolverMessage);
                resolve(msg);
            }
          };
          timeoutId = setTimeout(() => {
            forwarderSocket.off("message", onResolverMessage);
            reject(new Error(`Timeout waiting for resolver response for ${q.name}`));
          }, 2000);

          forwarderSocket.on("message", onResolverMessage);
          forwarderSocket.send(packetToForward, RESOLVER_PORT, RESOLVER_IP, (err) => {
            if (err) {
              if(timeoutId) clearTimeout(timeoutId);
              forwarderSocket.off("message", onResolverMessage);
              reject(new Error(`Failed to send query to resolver: ${err.message}`));
            }
          });
        });

        const resolverAnCount = resolverResponse.readUInt16BE(6);
        let resolverResponseOffset = 12; 

        const { length: resolverQuestionNameLength } = parseDomainName(resolverResponse, resolverResponseOffset);
        resolverResponseOffset += resolverQuestionNameLength + 4; 

        for (let j = 0; j < resolverAnCount; j++) {
          if (resolverResponseOffset >= resolverResponse.length) throw new Error("Buffer overflow parsing answers from resolver.");
          const answerNameInfo = parseDomainName(resolverResponse, resolverResponseOffset);
          let currentAnswerLength = answerNameInfo.length;
          currentAnswerLength += 10; // TYPE (2) + CLASS (2) + TTL (4) + RDLENGTH (2)
          if (resolverResponseOffset + currentAnswerLength > resolverResponse.length) {
              throw new Error("Buffer overflow reading answer header fields from resolver.");
          }
          const rdLength = resolverResponse.readUInt16BE(resolverResponseOffset + answerNameInfo.length + 8); // Offset for RDLENGTH
          currentAnswerLength += rdLength;
          
          collectedAnswersBuffers.push(resolverResponse.slice(resolverResponseOffset, resolverResponseOffset + currentAnswerLength));
          resolverResponseOffset += currentAnswerLength;
        }
      } catch (forwardError) {
        console.error(`Error forwarding query for ${q.name} or processing its response: ${forwardError.message}`);
      }
    }

    const responseHeader = Buffer.alloc(12);
    responseHeader.writeUInt16BE(requestId, 0); 

    let responseFlags = 0x8000;      // QR = 1 (response)
                                     // OPCODE is 0, so (OPCODE << 11) is 0.
    if (RD) responseFlags |= (1 << 8); // Copy RD from request
    responseFlags |= (1 << 7);         // RA = 1 (Recursion Available)
                                     // RCODE = 0 (No Error) is implicit.
    responseHeader.writeUInt16BE(responseFlags, 2);
    responseHeader.writeUInt16BE(qdcount, 4); 
    responseHeader.writeUInt16BE(collectedAnswersBuffers.length, 6); 
    responseHeader.writeUInt16BE(0, 8);  
    responseHeader.writeUInt16BE(0, 10); 

    const finalResponse = Buffer.concat([responseHeader, originalQuestionSectionBuffer, ...collectedAnswersBuffers]);
    udpSocket.send(finalResponse, rinfo.port, rinfo.address);

  } catch (err) {
    console.error(`Main processing error: ${err.message}\n${err.stack}`);
  }
});

udpSocket.on("listening", () => {
  const addr = udpSocket.address();
  console.log(`DNS forwarder listening on ${addr.address}:${addr.port}`);
});

udpSocket.on("error", (err) => {
  console.error(`UDP socket error:\n${err.stack}`);
  udpSocket.close();
});

forwarderSocket.on("error", (err) => {
  console.error(`Forwarder UDP socket error:\n${err.stack}`);
  forwarderSocket.close();
});