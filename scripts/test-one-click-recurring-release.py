#!/usr/bin/env python3
"""Repeated market-clock release acceptance, using synthetic GitHub source trees.

No production data, GitHub mutations, vendor calls, market compute or Actions.
"""
import importlib.util
import json
from pathlib import Path
from types import SimpleNamespace
import unittest
from unittest.mock import patch

SCRIPT=Path(__file__).with_name("one-click-four-system-release.py")
spec=importlib.util.spec_from_file_location("oneclick_cycle", SCRIPT)
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


class SequentialMarketRelease(unittest.TestCase):
    def setUp(self):
        self.asset={
            "pds_mark":m.PDS_MARK, "pds_binding":m.PDS_BINDING,
            "adaa":m.ADAA_SNAPSHOT,"eq":m.EQUITY_OVERLAY,
            "f2r":m.F2R_TARGET
        }
        self.blobs=[
            dict(zip(self.asset.values(),[x*40 for x in "abcde"])),
            dict(zip(self.asset.values(),[x*40 for x in "12345"])),
            dict(zip(self.asset.values(),[x*40 for x in "6789f"]))
        ]
        self.clocks=["2026-11-10","2026-11-11","2026-11-12"]
        self.shas=["0"*39+str(i) for i in (1,2,3)]
        self.source_main=["b"*39+str(i) for i in (1,2,3)]
        self.prs={}
        self.heads={}
        self.contents={}
        # Completed history is unchanged throughout these three synthetic
        # market dates. Include its retained evidence in every platform tree,
        # just as the real public tree does; the expected overlay excludes it.
        evidence_blob="a0"*20
        for tree in self.blobs:
            tree[m.F2R_EVIDENCE]=evidence_blob
        self.contents[evidence_blob]=json.dumps({
            "completedThrough":"2026-10-30","supportEnd":"2026-10-30"
        }).encode()
        for epoch in (1,2):
            base=self.shas[epoch-1]
            for kind,number in (("pds",epoch*100+1),
                                ("adaa",epoch*100+2),
                                ("equity",epoch*100+3)):
                path_group={"pds":("pds_mark","pds_binding"),
                            "adaa":("adaa",),
                            "equity":("eq",)}[kind]
                changed={self.asset[k]:self.blobs[epoch][self.asset[k]]
                         for k in path_group}
                head="a"*36+f"{number:04d}"
                title={"pds":"Review PDS hosted intake: ",
                       "adaa":"ADAA 7-file Thin source candidate ",
                       "equity":"Review Equity Alpha seven-file hosted candidate: "}[kind]+str(number)
                self.prs[number]={"number":number,"title":title,"state":"open",
                  "base":{"ref":"main","sha":base},
                  "head":{"sha":head},"user":{"login":"github-actions[bot]"},
                  "body":"Exact source prerelease: src. ZIP SHA256: "+"c"*64,
                  "changed":changed}
                self.heads[head]=changed
        for i in range(3):
            f2r_json={
             "schema_version":"2.0",
             "completed_performance":{"as_of_date":"2026-10-30",
                                      "support_end":"2026-10-30"},
             "live_state":{"official":{"holdings":[
                 {"asset":x,"target_weight":.25}
                 for x in ("EWY","QQQ","SPY","DBC")]},
                 "current_mtd":{"available":True,"as_of_date":self.clocks[i]},
                 "preview":{"available":True,
                            "market_cutoff_date":self.clocks[i]}}
            }
            self.contents[self.blobs[i][m.F2R_TARGET]]=json.dumps(f2r_json).encode()
            self.contents[self.blobs[i][m.PDS_MARK]]=json.dumps({
                "status":"PASS","official_mark_through":self.clocks[i]}).encode()
            self.contents[self.blobs[i][m.ADAA_SNAPSHOT]]=(
                "window.ADAA_SNAPSHOT = "+json.dumps({"snapshot_meta":{
                "validation_status":"PASS_RAW_PARITY",
                "canonical_calculation_source":"CANONICAL_ADAA_CALCULATION_AUTHORITY",
                "final_decision_asset_count":18,
                "market_data_through":self.clocks[i]}})+";").encode()
            self.contents[self.blobs[i][m.PDS_BINDING]]=json.dumps({
                "status":"PDS_SLACKQUANT_PUBLIC_BINDING_PASS",
                "public_as_of_date":self.clocks[i]}).encode()
            self.contents[self.blobs[i][m.EQUITY_OVERLAY]]=(
                'window.EA_LIVE_OVERLAY = '+
                json.dumps({"meta":{"benchmark":"ACWI",
                                    "marketDataThrough":self.clocks[i]}})+
                ';').encode()
        self.source_tree={k:{m.F2R_SOURCE:self.blobs[i][m.F2R_TARGET]}
                          for i,k in enumerate(self.source_main)}

    def run_at(self, i, pr_eras, source_epoch=None, expected=None, stage=True,
               extra_prs=(), group='', retain_equity=False):
        source_epoch=i if source_epoch is None else source_epoch
        now=self.shas[i]
        pr_list=[self.prs[n] for e in pr_eras for n in
                 (e*100+1,e*100+2,e*100+3)]
        pr_list.extend(self.prs[n] for n in extra_prs)
        current=self.blobs[i]
        def fake_gh(path,method="GET",data=None):
            if path==f"repos/{m.HOST}/git/ref/heads/main":
                return {"object":{"sha":now}}
            if path==f"repos/{m.F2R}/git/ref/heads/main":
                return {"object":{"sha":self.source_main[source_epoch]}}
            for n,pr in self.prs.items():
                if path.startswith(f"repos/{m.HOST}/pulls/{n}/files?"):
                    return [{"filename":path,"status":"modified"}
                            for path in pr["changed"]]
            raise AssertionError("unexpected gh "+path)
        def fake_tree(repo, commit):
            if repo==m.F2R:
                return self.source_tree[commit]
            if commit in self.shas:
                return self.blobs[self.shas.index(commit)]
            if commit in self.heads:
                return self.heads[commit]
            raise AssertionError("unknown synthetic SHA "+commit)
        def fake_public(repo,path,commit):
            if repo==m.F2R:
                blob=self.source_tree[commit][m.F2R_SOURCE]
            elif repo==m.HOST:
                blob=self.blobs[self.shas.index(commit)][path]
            else:
                raise AssertionError(repo)
            return self.contents[blob]
        with patch.object(m,"gh",side_effect=fake_gh),\
             patch.object(m,"tree",side_effect=fake_tree),\
             patch.object(m,"open_pulls",return_value=pr_list),\
             patch.object(m,"pull",side_effect=lambda repo,n:self.prs[n]),\
             patch.object(m,"pinned_public_file",side_effect=fake_public),\
             patch.object(m,"pinned_git_blob_bytes",
                          side_effect=lambda repo,sha:self.contents[sha]),\
             patch.object(m,"latest_merged_f2r_source",return_value=15+source_epoch),\
             patch.object(m,"validated_f2r_bytes",side_effect=lambda raw,main:raw),\
             patch.object(m,"reviewed_pair_overlay",return_value=(
                 {p:self.blobs[source_epoch][p] for p in (m.PDS_MARK,m.PDS_BINDING,m.ADAA_SNAPSHOT) if self.blobs[source_epoch][p]!=current[p]},
                 {"reuse":source_epoch==i})):
            return m.choose_current_inputs(SimpleNamespace(
                stage=stage,wait_seconds=60,expected_market_close=expected or "",
                release_group=group,retain_equity=retain_equity,
                paired_head_file=Path("retained") if group in ("core","full") else None))

    def test_nov10_published_then_nov11_then_nochange_then_nov12(self):
        # Start at Nov 10 published; incoming reviewed Nov 11 candidates
        # must be overlaid, WITHOUT loading hard-coded PR #75 / #85.
        main0,current0,changes1,identity1=self.run_at(0,(1,),source_epoch=1)
        self.assertEqual(main0,self.shas[0])
        self.assertEqual(changes1,{
            path:self.blobs[1][path] for path in self.asset.values()})
        self.assertEqual(identity1["f2r"]["review"],16)
        self.assertEqual(len(identity1["equity"]),1)
        # After that SAME reviewed bytes have been published to main,
        # source PRs stay OPEN but must be ignored, including old bot drafts.
        main1,current1,none,identityNoop=self.run_at(1,(1,))
        self.assertEqual(main1,self.shas[1])
        self.assertEqual(none,{})
        self.assertEqual(identityNoop["equity"],[])
        self.assertIsNone(identityNoop["f2r"]["review"])
        # Next market date / next source-owned PRs, while previous reviews
        # are still OPEN. Only the newest two-clock-dated candidates count.
        main2,current2,changes2,identity2=self.run_at(1,(1,2),source_epoch=2)
        self.assertEqual(changes2,{
            path:self.blobs[2][path] for path in self.asset.values()})
        self.assertEqual(identity2["equity"][0]["pr"],203)
        self.assertEqual(identity2["pds"][0]["pr"],201)
        self.assertEqual(identity2["adaa"][0]["pr"],202)
        self.assertEqual(identity2["f2r"]["review"],17)
        main3,current3,none2,identityNoop2=self.run_at(2,(1,2))
        self.assertEqual(none2,{})
        self.assertIsNone(identityNoop2["f2r"]["review"])

    def test_daily_core_does_not_select_or_read_equity_review(self):
        # Actual selector, synthetic source-owned pair and prior Equity bytes.
        with patch.object(m,"_review_public_snapshot",side_effect=AssertionError("independent review must not run")):
            _,_,changes,identity=self.run_at(0,(1,),source_epoch=1,
                expected=self.clocks[1],group="core",stage=False)
        self.assertEqual(set(changes),{m.PDS_MARK,m.PDS_BINDING,m.ADAA_SNAPSHOT,m.F2R_TARGET})
        self.assertEqual(identity["equity"],[])
        self.assertNotIn(m.EQUITY_OVERLAY,changes)

    def test_core_retains_own_clock_gate(self):
        with self.assertRaisesRegex(m.Hold,"CURRENT_SOURCE_OWNED_REVIEW_NOT_READY"):
            self.run_at(0,(),source_epoch=0,expected=self.clocks[1],group="core",stage=False)

    def test_core_requires_real_pair_not_legacy_fallback(self):
        args=SimpleNamespace(release_group="core",expected_market_close=self.clocks[1])
        with patch.object(m,"gh",return_value={"object":{"sha":self.shas[0]}}),\
             patch.object(m,"tree",return_value=self.blobs[0]):
            with self.assertRaisesRegex(m.Hold,"SCOPED_CORE_PAIRED_HEAD_REQUIRED"):
                m.choose_current_inputs(args)

    def test_equity_scope_selects_its_own_clock_not_pds(self):
        args=SimpleNamespace(release_group="extended",expected_market_close=self.clocks[1],
                             stage=False,wait_seconds=60)
        with patch.object(m,"gh",return_value={"object":{"sha":self.shas[0]}}),\
             patch.object(m,"tree",return_value=self.blobs[0]),\
             patch.object(m,"open_pulls",return_value=[]),\
             patch.object(m,"reviewed_overlay",return_value=({m.EQUITY_OVERLAY:self.blobs[1][m.EQUITY_OVERLAY]},[{"pr":103}])) as rev,\
             patch.object(m,"_market_clock_from_blob",return_value=self.clocks[1]),\
             patch.object(m,"ready_f2r_source",side_effect=AssertionError("no MVAR selection")):
            _,_,changes,_=m._portfolio_source_inputs(args)
        rev.assert_called_once_with("equity",self.blobs[0],[])
        self.assertEqual(changes,{m.EQUITY_OVERLAY:self.blobs[1][m.EQUITY_OVERLAY]})

    def test_equity_hold_and_stress_only_do_not_select_other_sources(self):
        for group in ("extended","stress"):
            args=SimpleNamespace(release_group=group,retain_equity=True,expected_market_close=self.clocks[1])
            with patch.object(m,"gh",return_value={"object":{"sha":self.shas[0]}}),\
                 patch.object(m,"tree",return_value=self.blobs[0]),\
                 patch.object(m,"reviewed_overlay",side_effect=AssertionError("no source scan")):
                _,_,changes,_=m._portfolio_source_inputs(args)
            self.assertEqual(changes,{})
            self.assertEqual(getattr(args,"_equity_hold",False),group=="extended")

    def test_stale_equity_is_retained_not_false_ready(self):
        args=SimpleNamespace(expected_market_close=self.clocks[1],stage=False,wait_seconds=60)
        with patch.object(m,"open_pulls",return_value=[]),\
             patch.object(m,"reviewed_overlay",return_value=({},[])),\
             patch.object(m,"_market_clock_from_blob",return_value=self.clocks[0]):
            self.assertEqual(m.scoped_equity(args,self.blobs[0]),({},[]))
        self.assertTrue(args._equity_hold)

    def test_group_path_boundaries(self):
        for group,allowed,denied in (
            ("core",m.PDS_MARK,m.EQUITY_OVERLAY),
            ("extended",m.EQUITY_OVERLAY,m.F2R_TARGET),
            ("stress",m.STRESS_TARGET,m.ADAA_SNAPSHOT)):
            args=SimpleNamespace(release_group=group,include_stress=group=="stress")
            m.group_paths(args,{allowed:"a"*40})
            with self.assertRaisesRegex(m.Hold,"OPERATION_GROUP_PATH_SCOPE"):
                m.group_paths(args,{denied:"b"*40})

    def test_mixed_requires_selected_public_parents(self):
        paths=m.EXTENSION_PATHS
        def bind(scope,main,tree,floor):
            import hashlib
            raw=scope.encode()
            blob=hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\x00"+raw).hexdigest()
            return paths[scope],raw,dict(blob=blob,sha256=hashlib.sha256(raw).hexdigest(),marketThrough=floor,approvalSha256="a"*64),True
        current={p:"b"*40 for p in paths.values()}
        for eq_ready,afi_ready in ((False,True),(True,False),(True,True)):
            args=SimpleNamespace(release_group="extended",expected_market_close=self.clocks[1],_equity_public_ready=eq_ready)
            def afi(*a):
                if not afi_ready:raise ValueError("AFI_HOLD")
                return bind(*a)
            # Stub retry to avoid real waits, preserve exact byte admission checks.
            with patch.object(m,"_extension_read",side_effect=lambda cb,scope,main,tree,floor:cb(scope,main,tree,floor)):
                raw,proof,held=m._extension_selection(args,self.shas[0],current,{"AFI":afi,"Mixed":bind})
            self.assertEqual("Mixed" in proof,eq_ready and afi_ready)
            self.assertEqual("Mixed" in held,not(eq_ready and afi_ready))

    def test_full_retains_unavailable_equity_and_mixed_but_keeps_core_and_afi(self):
        import hashlib
        args=SimpleNamespace(release_group="full",retain_equity=True,expected_market_close=self.clocks[1])
        base={**self.blobs[0],**{p:"b"*40 for p in m.EXTENSION_PATHS.values()}}
        core={m.PDS_MARK:self.blobs[1][m.PDS_MARK],m.RAMA_TARGET:"c"*40}
        raw=b"qualified AFI"
        blob=hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\x00"+raw).hexdigest()
        afi=(m.EXTENSION_PATHS["AFI"],raw,dict(blob=blob,sha256=hashlib.sha256(raw).hexdigest(),
            marketThrough=self.clocks[1],approvalSha256="a"*64),True)
        with patch.object(m,"_portfolio_source_inputs",return_value=(self.shas[0],base,dict(core),{})),\
             patch.object(m,"_extension_read",return_value=afi) as reader,\
             patch.object(m,"open_pulls",side_effect=AssertionError("known local Equity HOLD must not poll")):
            _,_,delta,identity=m.source_inputs(args,extension_receivers={"AFI":object(),"Mixed":object()})
        self.assertEqual(delta,{**core,m.EXTENSION_PATHS["AFI"]:blob})
        self.assertTrue(args._equity_hold)
        self.assertEqual(args._extension_holds,["Mixed"])
        self.assertEqual(reader.call_count,1)
        self.assertNotIn(m.EQUITY_OVERLAY,delta)
        self.assertEqual(identity["operation_group"],"full")

    def _new_source_review(self, old_number, new_number, paths, created):
        previous=self.prs[old_number]
        head="b"*36+f"{new_number:04x}"
        proposed=dict(previous["changed"])
        proposed.update(paths)
        pr={**previous,"number":new_number,"head":{"sha":head},
            "changed":proposed,"created_at":created}
        self.prs[new_number]=pr
        self.heads[head]=proposed

    def test_multiple_same_close_native_reviews_take_one_newest_source_revision(self):
        # Three bot-reviewed and source-pinned snapshots may exist for one XNYS
        # date after normal Yahoo adjusted-close vintage updates. Never splice
        # returns/receipts of one revision with the other's portfolio history.
        newer_pds={m.PDS_MARK:"a1"*20,m.PDS_BINDING:"b2"*20}
        newer_adaa={m.ADAA_SNAPSHOT:"c3"*20}
        self._new_source_review(101,111,newer_pds,"2026-11-12T04:32:39Z")
        self._new_source_review(102,112,newer_adaa,"2026-11-12T04:42:32Z")
        self.contents["a1"*20]=json.dumps({"status":"PASS",
                              "official_mark_through":"2026-11-11"}).encode()
        self.contents["b2"*20]=json.dumps({
           "status":"PDS_SLACKQUANT_PUBLIC_BINDING_PASS",
           "public_as_of_date":"2026-11-12"}).encode()
        self.contents["c3"*20]=self.contents[self.blobs[1][m.ADAA_SNAPSHOT]]
        _,_,changes,identity=self.run_at(0,(1,),source_epoch=1,
                                      expected="2026-11-11",extra_prs=(111,112))
        self.assertEqual(changes[m.PDS_MARK],"a1"*20)
        self.assertEqual(changes[m.PDS_BINDING],"b2"*20)
        self.assertEqual(changes[m.ADAA_SNAPSHOT],"c3"*20)
        self.assertEqual(identity["pds"][0]["pr"],111)
        self.assertEqual(identity["pds"][0]["superseded_prs"],[101])
        self.assertEqual(identity["adaa"][0]["pr"],112)
        self.assertEqual(identity["adaa"][0]["superseded_prs"],[102])

    def test_same_close_changed_public_path_set_must_still_hold(self):
        extra="public/data/systems/pds/public_core_monthly_returns.csv"
        self._new_source_review(101,111,{m.PDS_MARK:"a1"*20,
              m.PDS_BINDING:"b2"*20,extra:"c3"*20},"2026-11-12T04:32:39Z")
        self.contents["a1"*20]=json.dumps({
            "status":"PASS","official_mark_through":"2026-11-11"}).encode()
        self.contents["b2"*20]=json.dumps({
            "status":"PDS_SLACKQUANT_PUBLIC_BINDING_PASS",
            "public_as_of_date":"2026-11-12"}).encode()
        with self.assertRaisesRegex(m.Hold,
                    "SOURCE_REVIEW_SUPERSESSION_PATH_SET_CHANGED_PDS"):
            self.run_at(0,(1,),source_epoch=1,extra_prs=(111,))

    def test_unverified_adaa_snapshot_clock_is_not_authorized(self):
        invalid_blob=self.blobs[1][m.ADAA_SNAPSHOT]
        self.contents[invalid_blob]=(
           'window.ADAA_SNAPSHOT = '+json.dumps({"snapshot_meta":{
             "validation_status":"PASS_RAW_PARITY",
             "canonical_calculation_source":"UNTRUSTED",
             "final_decision_asset_count":18,
             "market_data_through":"2026-11-11"}})+';').encode()
        with self.assertRaisesRegex(m.Hold,"ADAA_REVIEW_SOURCE_PARITY_HOLD"):
            self.run_at(0,(1,),source_epoch=1)

    def test_explicit_new_close_never_returns_false_no_change(self):
        # Source-owned Windows PDS already approved Nov 11, but current
        # hosted PRs still show Nov 10. The release must HOLD, not claim PASS.
        with self.assertRaisesRegex(m.Hold,
                "CURRENT_SOURCE_OWNED_REVIEW_NOT_READY_FOR_MARKET_CLOSE"):
            self.run_at(0,(),source_epoch=0,
                        expected="2026-11-11",stage=False)

    def test_explicit_current_close_allows_genuine_no_change(self):
        _,_,updates,_=self.run_at(1,(1,),
                   expected="2026-11-11",stage=False)
        self.assertEqual(updates,{})

    def test_old_untrusted_pds_title_is_not_a_source_receipt(self):
        review={"number":700,"title":"Review PDS hosted intake: forged"}
        pr={"number":700,"state":"open","base":{"ref":"main","sha":"a"*40},
            "head":{"sha":"b"*40},"user":{"login":"random-user"}}
        with patch.object(m,"pull",return_value=pr),\
             patch.object(m,"gh",side_effect=AssertionError("never fetch files")):
            change,records=m.reviewed_overlay("pds",{},[review])
        self.assertEqual(change,{})
        self.assertEqual(records,[])


if __name__=="__main__":
    unittest.main()
