static class Program
{
    static void Main()
    {
        CLS.Test();
        Console.WriteLine($"\n{Harness.Passed} of {Harness.Total} tests passed");
    }
}

// Test helper (no need to touch)
static class Harness
{
    public static int Passed, Total;

    public static void Check(string name, Func<object> run, object expected)
    {
        Total++;
        string want = expected as string ?? Show(expected);
        try
        {
            object result = run();
            string got = result as string ?? Show(result);
            if (got == want) { Passed++; Console.WriteLine($"[PASS] {name}"); }
            else Console.WriteLine($"[FAIL] {name}\n    expected {Cut(want)}\n    got      {Cut(got)}");
        }
        catch (NotImplementedException) { Console.WriteLine($"[FAIL] {name}: not written yet"); }
        catch (Exception e) { Console.WriteLine($"[FAIL] {name}: {e.GetType().Name}: {e.Message}"); }
    }

    static string Cut(string s) => s.Length <= 300 ? s : s[..300] + " ...";

    // A big input must finish in 4 seconds, so a slow way fails with a clear message.
    public static object InTime(Func<object> run)
    {
        object result = null;
        System.Runtime.ExceptionServices.ExceptionDispatchInfo error = null;
        var thread = new Thread(() =>
        {
            try { result = run(); }
            catch (Exception e) { error = System.Runtime.ExceptionServices.ExceptionDispatchInfo.Capture(e); }
        }, 64 * 1024 * 1024) { IsBackground = true };
        thread.Start();
        if (!thread.Join(4000)) throw new TimeoutException("too slow. Your answers can be right, but this big input needs a faster way. See the last approach in the guide.");
        error?.Throw();
        return result;
    }

    // Numbers, bools and (nested) lists as text, like [1, [2, 3]].
    public static string Show(object o) => o switch
    {
        null => "null",
        string s => s,
        bool b => b ? "true" : "false",
        System.Collections.IEnumerable e => "[" + string.Join(", ", e.Cast<object>().Select(Show)) + "]",
        _ => o.ToString() ?? "",
    };
}
