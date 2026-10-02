"""Single-range static HTTP support for local HTML5 video previews."""
import http.server
import os
import re

class RangeRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Accept-Ranges','bytes')
        self.send_header('Cache-Control','no-cache')
        super().end_headers()

    def send_head(self):
        self._byte_range=None
        header=self.headers.get('Range')
        path=self.translate_path(self.path)
        if not header or not os.path.isfile(path):
            return super().send_head()
        match=re.fullmatch(r'bytes=(\d*)-(\d*)',header.strip())
        size=os.path.getsize(path)
        if not match or not any(match.groups()):
            self.send_error(400,'Invalid byte range');return None
        lo,hi=match.groups()
        if not lo:
            count=int(hi);start=max(0,size-count);end=size-1
        else:
            start=int(lo);end=min(int(hi),size-1) if hi else size-1
        if start>=size or start>end or size==0:
            self.send_response(416);self.send_header('Content-Range',f'bytes */{size}');self.send_header('Content-Length','0');self.end_headers();return None
        f=open(path,'rb');self._byte_range=(start,end)
        self.send_response(206)
        self.send_header('Content-type',self.guess_type(path))
        self.send_header('Content-Length',str(end-start+1))
        self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
        self.send_header('Last-Modified',self.date_time_string(os.fstat(f.fileno()).st_mtime))
        self.end_headers();return f

    def copyfile(self,source,outputfile):
        try:
            if self._byte_range is None:return super().copyfile(source,outputfile)
            start,end=self._byte_range;source.seek(start);remaining=end-start+1
            while remaining:
                chunk=source.read(min(1024*1024,remaining))
                if not chunk:break
                outputfile.write(chunk);remaining-=len(chunk)
        except (BrokenPipeError,ConnectionResetError):
            pass
