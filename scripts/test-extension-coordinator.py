"""Offline integration fixture for the reviewed coordinator, no GitHub writes."""
import base64
import hashlib
import importlib.util
import os
from pathlib import Path
from types import SimpleNamespace
import unittest
from unittest.mock import patch

source = Path(os.environ.get('SLACKQUANT_COORDINATOR_TEST_SOURCE',
                             str(Path(__file__).with_name('one-click-four-system-release.py'))))
spec = importlib.util.spec_from_file_location('coordinator_extension', source)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


def blob(raw):
    return hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest()


class Coordinator(unittest.TestCase):
    def setUp(self):
        self.main, self.head = '1'*40, '2'*40
        self.args = SimpleNamespace(stage=True, independent_only=True,
                                    expected_market_close='2026-12-16',
                                    approved_head=self.head, wait_seconds=60)
        self.eq = sorted(m.EQUITY_PATHS)[0]
        self.prior = {p:blob(b'old') for p in m.EXTENSION_PATHS.values()}
        self.prior[self.eq] = '3'*40
        self.incumbent = {}
        self.review = {}
        self.calls = []
        self.existing = []
        self.pr = dict(number=1, state='open', draft=False, mergeable=True,
                       base={'sha':self.main}, head={'sha':self.head})
        mocks = dict(_portfolio_source_inputs=lambda a:(self.main,dict(self.prior),dict(self.incumbent),{'platform_main':self.main}),
                     _check_paired_core=lambda *a:None, open_pulls=lambda:self.existing,
                     pull=lambda *a:self.pr, tree=lambda repo,head:dict(self.prior if head==self.main else self.review),
                     gh=self.gh, _release_build_checks_satisfied=lambda b:True,
                     check_f2r_evidence_transition=lambda *a:None, wait_for_pages=lambda *a:{'status':'MOCK_DEPLOYED'},
                     verify_extension_hosted=lambda commit,evidence:{k:v['sha256'] for k,v in evidence.items()})
        for name, value in mocks.items():
            p=patch.object(m,name,value,create=True);p.start();self.addCleanup(p.stop)

    def gh(self, path, method='GET', data=None):
        self.calls.append((path,method,data))
        if path.endswith('/git/blobs'):
            return {'sha':blob(base64.b64decode(data['content']))}
        if path.endswith('/git/trees'):
            self.review=dict(self.prior)
            self.review.update({x['path']:x['sha'] for x in data['tree']})
            return {'sha':'4'*40}
        if path.endswith('/git/commits/'+self.main): return {'tree':{'sha':'5'*40}}
        if path.endswith('/git/commits'): return {'sha':self.head}
        if path.endswith('/git/refs'): return {}
        if path.endswith('/pulls'):
            self.pr['head']['ref']=data['head'];self.pr['body']=data['body']
            return self.pr
        if path.endswith('/git/ref/heads/main'): return {'object':{'sha':self.main}}
        if 'check-runs' in path: return {'check_runs':[]}
        if path.endswith('/merge'): return {'merged':True,'sha':'6'*40}
        raise AssertionError(path)

    def receiver(self, raw):
        def get(scope,main,tree,floor):
            path=m.EXTENSION_PATHS[scope]
            info=dict(blob=blob(raw),sha256=hashlib.sha256(raw).hexdigest(),
                      marketThrough=floor,approvalSha256='a'*64)
            return path,raw,info,tree[path]!=info['blob']
        return get

    def posts(self,suffix):
        return [x for x in self.calls if x[0].endswith(suffix) and x[1]=='POST']

    def test_unchanged_no_pr(self):
        c,i,new=m.stage(self.args,extension_receivers={'AFI':self.receiver(b'old')})
        self.assertIsNone(c);self.assertFalse(new);self.assertEqual(self.calls,[])

    def test_two_extensions_one_pr(self):
        c,i,new=m.stage(self.args,extension_receivers={'AFI':self.receiver(b'a'),'Mixed':self.receiver(b'm')})
        self.assertTrue(new);self.assertEqual(len(self.posts('/pulls')),1)
        self.assertEqual(len(self.posts('/git/blobs')),2)
        self.assertEqual(set(i['extensions']),{'AFI','Mixed'})
        self.assertEqual(self.review[self.eq],self.prior[self.eq])

    def test_hold_does_not_block_incumbent(self):
        def deny(*a): raise ValueError('no approval')
        self.incumbent[self.eq]='7'*40
        c,i,new=m.stage(self.args,extension_receivers={'AFI':deny,'Mixed':self.receiver(b'm')})
        self.assertTrue(new);self.assertEqual(self.args._extension_holds,['AFI'])
        self.assertEqual(self.review[self.eq],'7'*40)
        self.assertEqual(self.review[m.EXTENSION_PATHS['AFI']],self.prior[m.EXTENSION_PATHS['AFI']])

    def test_no_first_admission(self):
        del self.prior[m.EXTENSION_PATHS['AFI']]
        c,i,new=m.stage(self.args,extension_receivers={'AFI':self.receiver(b'a')})
        self.assertIsNone(c);self.assertEqual(self.args._extension_holds,['AFI']);self.assertEqual(self.calls,[])

    def test_bad_path_or_hash_held(self):
        good=self.receiver(b'a')
        def wrong(scope,main,tree,floor):
            p,r,i,c=good(scope,main,tree,floor);return 'unapproved/path',r,i,c
        c,i,new=m.stage(self.args,extension_receivers={'AFI':wrong})
        self.assertIsNone(c);self.assertEqual(self.args._extension_holds,['AFI'])

    def test_existing_pr_exact_reuse_and_tamper(self):
        receivers={'AFI':self.receiver(b'a')}
        c,i,new=m.stage(self.args,extension_receivers=receivers);self.existing=[c]
        self.calls.clear();self.assertFalse(m.stage(self.args,extension_receivers=receivers)[2]);self.assertEqual(self.calls,[])
        self.review['unexpected']='8'*40
        with self.assertRaisesRegex(m.Hold,'TREE_HOLD'):m.stage(self.args,extension_receivers=receivers)

    def test_publish_revalidates(self):
        receivers={'AFI':self.receiver(b'a')};c,i,new=m.stage(self.args,extension_receivers=receivers)
        self.assertEqual(m.publish(self.args,c,extension_receivers=receivers),{'status':'MOCK_DEPLOYED','extensions':{'AFI':hashlib.sha256(b'a').hexdigest()}})
        self.assertEqual(sum(x[1]=='PUT' and x[0].endswith('/merge') for x in self.calls),1)

    def test_publish_changed_source_rejected(self):
        c,i,new=m.stage(self.args,extension_receivers={'AFI':self.receiver(b'a')})
        with self.assertRaisesRegex(m.Hold,'SOURCE_CHANGED_BEFORE_MERGE'):
            m.publish(self.args,c,extension_receivers={'AFI':self.receiver(b'b')})
        self.assertFalse(any(x[1]=='PUT' for x in self.calls))

    def test_publish_unapproved_delta_rejected(self):
        c,i,new=m.stage(self.args,extension_receivers={'AFI':self.receiver(b'a')})
        self.review[m.EXTENSION_PATHS['Mixed']]='9'*40
        with self.assertRaisesRegex(m.Hold,'PREMERGE_TREE_SCOPE'):
            m.publish(self.args,c,extension_receivers={'AFI':self.receiver(b'a')})
        self.assertFalse(any(x[1]=='PUT' for x in self.calls))

    def test_legacy_no_extensions(self):
        self.incumbent[self.eq]='7'*40
        c,i,new=m.stage(self.args);self.assertTrue(new);self.assertNotIn('extensions',i)
        self.assertEqual(m.publish(self.args,c),{'status':'MOCK_DEPLOYED'})


if __name__=='__main__': unittest.main()
