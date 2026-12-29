using System.Text.Json;using System.Text.RegularExpressions;using Microsoft.CodeAnalysis;using Microsoft.CodeAnalysis.CSharp;using Microsoft.CodeAnalysis.CSharp.Syntax;
var files=JsonSerializer.Deserialize<List<string>>(File.ReadAllText(args[0]))!;var outp=new List<object>();
var po=new CSharpParseOptions(LanguageVersion.Latest);
static string Lf(string s)=>s.Replace("\r\n","\n").TrimStart('\uFEFF');
static string Clean(string s)=>string.Join("\n",s.Split('\n').Where(l=>!Regex.IsMatch(l,@"^\s*#\s*(region|endregion)")));
foreach(var f in files){try{
 string cls=Path.GetFileNameWithoutExtension(f),dir=Path.GetDirectoryName(Path.GetDirectoryName(f))!;
 string solf=Directory.GetFiles(dir,cls+"_Solution.cs",SearchOption.AllDirectories).First();
 string bt=Lf(File.ReadAllText(f)),st=Lf(File.ReadAllText(solf));
 var br=(CompilationUnitSyntax)CSharpSyntaxTree.ParseText(bt,po).GetRoot();var sr=(CompilationUnitSyntax)CSharpSyntaxTree.ParseText(st,po).GetRoot();
 var bc=br.Members.OfType<TypeDeclarationSyntax>().First(c=>c.Identifier.Text==cls);var sc=sr.Members.OfType<TypeDeclarationSyntax>().First(c=>c.Identifier.Text==cls+"_Solution");
 // statement
 var m=Regex.Match(bt,@"#region Problem[^\n]*\n([\s\S]*?)#endregion");
 string stmt=m.Success?string.Join("\n",m.Groups[1].Value.Split('\n').Select(l=>l.Trim()).Where(l=>l.StartsWith("//")&&!Regex.IsMatch(l,@"^//\s*[-=]{8,}$"))):"";
 int tpos=Regex.Match(bt,@"^[ \t]*#region Tests",RegexOptions.Multiline).Index;
 bool Stub(MemberDeclarationSyntax x)=>x is BaseMethodDeclarationSyntax&&x.ToString().Contains("NotImplementedException");
 var code=bc.Members.Where(x=>x.SpanStart<tpos).ToList();var test=bc.Members.Where(x=>x.SpanStart>=tpos).ToList();
 string Txt(SyntaxNode x)=>Clean(x.ToFullString()).Trim('\n');
 var body=code.Select((x,i)=>{var t=x.ToFullString();if(i==0){var k=t.IndexOf("#endregion");if(k>=0)t=t[(t.IndexOf('\n',k)+1)..];}return Clean(t).Trim('\n');}).ToList();
 var other=br.Members.Where(x=>x!=bc).Select(Txt).ToList();var sother=sr.Members.Where(x=>x!=sc).Select(Txt).ToList();
 // tests: "solution ? A : B" -> B
 var rw=new Rw();var tt=string.Join("\n\n",test.Select(x=>Clean(rw.Visit(x)!.ToFullString()).Trim('\n')));
 tt=Regex.Replace(tt,@"\bTest\(bool solution\)","Test()");
 var names=test.Concat(code).Where(x=>!Stub(x)).SelectMany(Names).ToHashSet();
 var stubs=code.Where(Stub).SelectMany(Names).ToHashSet();
 string Sig(MemberDeclarationSyntax x)=>x is MethodDeclarationSyntax a?a.Identifier.Text+"("+string.Join(",",a.ParameterList.Parameters.Select(p=>p.Type+""))+")":x is BaseMethodDeclarationSyntax?x.GetHashCode()+"":string.Join(",",Names(x));
 var tsig=test.Select(Sig).ToHashSet();
 var smem=sc.Members.Where(x=>!tsig.Contains(Sig(x))&&!Regex.IsMatch(x.ToString(),@"const \w+ (\w+)\s*=\s*\w+\.\1;")).ToList();var snames=smem.SelectMany(Names).ToHashSet();
 var ssig=smem.Select(Sig).ToHashSet();var keep=code.Where(x=>!Stub(x)&&!ssig.Contains(Sig(x))&&!Names(x).Any(n=>snames.Contains(n)&&x is not BaseMethodDeclarationSyntax)).Select((x,i)=>body[code.IndexOf(x)]).ToList();
 var sm=string.Join("\n\n",smem.Select(x=>Clean(x.ToFullString()).Trim('\n')));
 sm=Regex.Replace(sm,@"\b"+cls+@"_Solution\.","");sm=Regex.Replace(sm,@"\b"+cls+@"\.","");
 var ren=new List<string>();
 foreach(var n in snames.Where(n=>n.EndsWith("_Better")).ToList()){var b=n[..^7];if(snames.Contains(b)&&(stubs.Contains(b)||code.SelectMany(Names).Contains(b))){sm=Regex.Replace(sm,@"\b"+b+@"\b",b+"_Basic");sm=Regex.Replace(sm,@"\b"+n+@"\b",b);ren.Add(b);}}
 string us=string.Concat(br.Usings.Concat(sr.Usings).Select(u=>u.ToString()+"\n").Distinct());string ub=string.Concat(br.Usings.Select(u=>u.ToString()+"\n").Distinct());
 string Wrap(IEnumerable<string> ps)=>"static partial class "+cls+"\n{\n"+string.Join("\n\n",ps.Where(p=>p.Trim()!=""))+"\n}";
 var tier=Regex.Match(bt,@"\[(\w+)\]\s*$",RegexOptions.Multiline).Groups[1].Value;
 outp.Add(new{file=f,cls,ok=true,stmt,usings=ub,start=string.Join("\n\n",other.Append(Wrap(body))),sol=us+string.Join("\n\n",other.Concat(sother).Append(Wrap(keep.Append(sm)))),main=Wrap([tt]),level=tier,ren,partial=true});
}catch(Exception e){outp.Add(new{file=f,ok=false,err=e.Message});}}
File.WriteAllText(args[1],JsonSerializer.Serialize(outp));
static IEnumerable<string> Names(MemberDeclarationSyntax x)=>x switch{MethodDeclarationSyntax a=>[a.Identifier.Text],BaseTypeDeclarationSyntax a=>[a.Identifier.Text],DelegateDeclarationSyntax a=>[a.Identifier.Text],BaseFieldDeclarationSyntax a=>a.Declaration.Variables.Select(v=>v.Identifier.Text),PropertyDeclarationSyntax a=>[a.Identifier.Text],_=>[]};
class Rw:CSharpSyntaxRewriter{
 static bool Sol(ExpressionSyntax e)=>e is IdentifierNameSyntax{Identifier.Text:"solution"};
 public override SyntaxNode VisitConditionalExpression(ConditionalExpressionSyntax n)=>Sol(n.Condition)?Visit(n.WhenFalse)!.WithTriviaFrom(n):base.VisitConditionalExpression(n)!;
 public override SyntaxNode VisitIfStatement(IfStatementSyntax n)=>Sol(n.Condition)?(n.Else!=null?Visit(n.Else.Statement)!.WithTriviaFrom(n):SyntaxFactory.EmptyStatement().WithTriviaFrom(n)):base.VisitIfStatement(n)!;
}
