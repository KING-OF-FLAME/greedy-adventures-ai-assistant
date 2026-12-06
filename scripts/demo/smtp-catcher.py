# SMTP catcher for the demo: saves each message (with its HTML part) to <dir>/mails.json.
import socketserver, sys, json, email, time, email.header
OUT = sys.argv[1]; mails = []
def dec(s): return str(email.header.make_header(email.header.decode_header(s or "")))
class H(socketserver.StreamRequestHandler):
    def w(self, s): self.wfile.write((s + "\r\n").encode())
    def handle(self):
        self.w("220 sink ready")
        while True:
            line = self.rfile.readline()
            if not line: return
            up = line.decode(errors="replace").strip().upper()
            if up.startswith(("EHLO", "HELO")): self.w("250-sink"); self.w("250 8BITMIME")
            elif up == "DATA":
                self.w("354 go"); data = []
                while True:
                    l = self.rfile.readline()
                    if l in (b".\r\n", b".\n", b""): break
                    data.append(l[1:] if l.startswith(b"..") else l)
                msg = email.message_from_bytes(b"".join(data)); html = text = ""
                for part in msg.walk():
                    ct = part.get_content_type()
                    if ct == "text/html": html = part.get_payload(decode=True).decode(errors="replace")
                    if ct == "text/plain": text = part.get_payload(decode=True).decode(errors="replace")
                mails.append({"from": dec(msg["From"]), "to": dec(msg["To"]), "subject": dec(msg["Subject"]), "html": html, "text": text, "at": time.time()})
                json.dump(mails, open(OUT, "w")); self.w("250 queued")
            elif up == "QUIT": self.w("221 bye"); return
            else: self.w("250 ok")
socketserver.ThreadingTCPServer.allow_reuse_address = True
socketserver.ThreadingTCPServer(("127.0.0.1", 2525), H).serve_forever()
