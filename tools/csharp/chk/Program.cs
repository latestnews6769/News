using System.Diagnostics;using System.Text.Json;using System.Collections.Concurrent;using Microsoft.CodeAnalysis;using Microsoft.CodeAnalysis.CSharp;
// in: [{id,src,run}]  out: [{id,ok,err,out,stderr,code,timeout}]
var items=JsonSerializer.Deserialize<List<Dictionary<string,string>>>(File.ReadAllText(args[0]))!;
var refs=Directory.GetFiles(Directory.GetDirectories("/usr/lib/dotnet/packs/Microsoft.NETCore.App.Ref")[0]+"/ref/net10.0","*.dll").Select(f=>(MetadataReference)MetadataReference.CreateFromFile(f)).ToArray();
var po=new CSharpParseOptions(LanguageVersion.Latest);var co=new CSharpCompilationOptions(OutputKind.ConsoleApplication,allowUnsafe:true,optimizationLevel:OptimizationLevel.Release,concurrentBuild:false);
var dir=Path.GetFullPath(args[1]+".d");Directory.CreateDirectory(dir);File.WriteAllText(dir+"/rc.json","{\"runtimeOptions\":{\"tfm\":\"net10.0\",\"framework\":{\"name\":\"Microsoft.NETCore.App\",\"version\":\"10.0.0\"}}}");
var res=new ConcurrentBag<object>();int n=0;
Parallel.ForEach(items,new ParallelOptions{MaxDegreeOfParallelism=3},it=>{
 var id=it["id"];try{
 var c=CSharpCompilation.Create("P",[CSharpSyntaxTree.ParseText(it["src"],po)],refs,co);var dll=$"{dir}/{Interlocked.Increment(ref n)}.dll";
 Microsoft.CodeAnalysis.Emit.EmitResult r;using(var fs=File.Create(dll))r=c.Emit(fs);
 string fix=null;
 if(!r.Success&&r.Diagnostics.Any(d=>d.Id=="CS8803")){ // put top-level statements before the types
  var k=it["src"].IndexOf('\n')+1;var rt=(Microsoft.CodeAnalysis.CSharp.Syntax.CompilationUnitSyntax)CSharpSyntaxTree.ParseText(it["src"][k..],po).GetRoot();
  var g=rt.Members.Where(m=>m is Microsoft.CodeAnalysis.CSharp.Syntax.GlobalStatementSyntax);var t=rt.Members.Where(m=>m is not Microsoft.CodeAnalysis.CSharp.Syntax.GlobalStatementSyntax);
  string J(IEnumerable<SyntaxNode> q)=>string.Join("\n",q.Select(m=>m.ToFullString().Trim('\r','\n')));
  fix=(J(rt.Usings)+"\n\n"+J(g)+"\n\n"+J(t)+"\n"+rt.EndOfFileToken.ToFullString()).Trim('\n');
  c=CSharpCompilation.Create("P",[CSharpSyntaxTree.ParseText(it["src"][..k]+fix,po)],refs,co);using(var fs=File.Create(dll))r=c.Emit(fs);}
 if(!r.Success){File.Delete(dll);res.Add(new{id,ok=false,err=r.Diagnostics.Where(d=>d.Severity==DiagnosticSeverity.Error).Take(4).Select(d=>{var l=d.Location.GetLineSpan().StartLinePosition;return $"{d.Id} L{l.Line+1}: {d.GetMessage()}";}).ToArray()});return;}
 var psi=new ProcessStartInfo("/usr/lib/dotnet/dotnet",["exec","--runtimeconfig",dir+"/rc.json",dll]){RedirectStandardOutput=true,RedirectStandardError=true,RedirectStandardInput=true,WorkingDirectory=dir};psi.Environment["DOTNET_CLI_TELEMETRY_OPTOUT"]="1";psi.Environment["LANG"]="en_US.UTF-8";psi.Environment["DOTNET_TieredPGO"]="0";
 using var p=Process.Start(psi)!;p.StandardInput.Close();var o=p.StandardOutput.ReadToEndAsync();var e=p.StandardError.ReadToEndAsync();bool to=!p.WaitForExit(12000);if(to)p.Kill(true);p.WaitForExit();
 var so=o.Result;res.Add(new{id,ok=true,@out=so.Length>6000?so[..6000]:so,big=so.Length,stderr=e.Result.Length>600?e.Result[..600]:e.Result,code=p.ExitCode,timeout=to,fix});File.Delete(dll);
 }catch(Exception x){res.Add(new{id,ok=false,err=new[]{"CHK "+x.Message}});}
});
File.WriteAllText(args[1],JsonSerializer.Serialize(res));
