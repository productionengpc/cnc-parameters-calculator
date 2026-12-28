using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Threading;
using System.Windows.Forms;

namespace SpeedsAndFeedsPro
{
    static class Program
    {
        [STAThread]
        static void Main()
        {
            try
            {
                string exeDir = AppDomain.CurrentDomain.BaseDirectory;
                string[] candidates = new string[]
                {
                    Path.Combine(exeDir, "cnc_parameters_calculator.exe"),
                    Path.Combine(exeDir, "target", "release", "cnc_parameters_calculator.exe"),
                    Path.Combine(exeDir, "speeds_and_feeds_rust.exe"),
                    Path.Combine(exeDir, "target", "release", "speeds_and_feeds_rust.exe")
                };
                string rustServerExe = candidates[0];
                foreach (string candidate in candidates)
                {
                    if (File.Exists(candidate))
                    {
                        rustServerExe = candidate;
                        break;
                    }
                }

                // Check if server is already running on port 8080
                bool serverRunning = IsServerResponding("http://127.0.0.1:8080/api/materials");

                if (!serverRunning && File.Exists(rustServerExe))
                {
                    // Start the Rust backend server silently with no console window
                    ProcessStartInfo serverPsi = new ProcessStartInfo
                    {
                        FileName = rustServerExe,
                        Arguments = "--no-browser --port 8080",
                        WorkingDirectory = exeDir,
                        CreateNoWindow = true,
                        UseShellExecute = false,
                        WindowStyle = ProcessWindowStyle.Hidden
                    };
                    Process.Start(serverPsi);

                    // Wait up to 3 seconds for Rust server to be ready
                    for (int i = 0; i < 30; i++)
                    {
                        Thread.Sleep(100);
                        if (IsServerResponding("http://127.0.0.1:8080/api/materials"))
                        {
                            serverRunning = true;
                            break;
                        }
                    }
                }

                string url = "http://127.0.0.1:8080";

                string bravePath = @"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe";
                string edgePath = @"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe";
                string edgePath64 = @"C:\Program Files\Microsoft\Edge\Application\msedge.exe";
                string chromePath = @"C:\Program Files\Google\Chrome\Application\chrome.exe";

                string targetBrowser = null;
                // Prioritize Brave and Edge because Chrome on this system has broken extension registries
                if (File.Exists(bravePath)) targetBrowser = bravePath;
                else if (File.Exists(edgePath)) targetBrowser = edgePath;
                else if (File.Exists(edgePath64)) targetBrowser = edgePath64;
                else if (File.Exists(chromePath)) targetBrowser = chromePath;

                bool launched = false;
                if (targetBrowser != null)
                {
                    try
                    {
                        ProcessStartInfo psi = new ProcessStartInfo
                        {
                            FileName = targetBrowser,
                            Arguments = string.Format("--app=\"{0}\" --window-size=1380,900", url),
                            UseShellExecute = false
                        };
                        Process p = Process.Start(psi);
                        launched = (p != null);
                    }
                    catch
                    {
                        launched = false;
                    }
                }

                if (!launched)
                {
                    Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show("Error launching Speeds & Feeds Pro: " + ex.Message, "Speeds & Feeds Pro", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        static bool IsServerResponding(string url)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                req.Timeout = 500;
                req.Method = "GET";
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    return resp.StatusCode == HttpStatusCode.OK;
                }
            }
            catch
            {
                return false;
            }
        }
    }
}
