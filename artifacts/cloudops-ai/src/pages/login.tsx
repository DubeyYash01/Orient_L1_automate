import { useState } from "react";
import { useLocation } from "wouter";
import { Cloud, Key, Shield, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Login() {
  const [, setLocation] = useLocation();
  const [roleArn, setRoleArn] = useState("");
  const [sessionName, setSessionName] = useState("");

  const handleSSOLogin = () => {
    setLocation("/");
  };

  const handleRoleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (roleArn && sessionName) {
      setLocation("/");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background grid pattern */}
      <div 
        className="absolute inset-0 z-0 opacity-20 pointer-events-none" 
        style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)`,
          backgroundSize: '24px 24px'
        }}
      />
      
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl">
        <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex justify-center mb-4">
            <div className="bg-sky-500/10 p-3 rounded-2xl border border-sky-500/20">
              <Cloud className="h-10 w-10 text-sky-500" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-slate-100 tracking-tight mb-2">CloudOps AI</h1>
          <p className="text-slate-400 font-medium tracking-wide">Powered by Orient Technologies</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both">
          <Card className="bg-slate-900/60 border-slate-800 backdrop-blur-md">
            <CardHeader>
              <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center mb-4 border border-slate-700">
                <Key className="h-5 w-5 text-sky-400" />
              </div>
              <CardTitle className="text-xl text-slate-200">AWS Single Sign-On</CardTitle>
              <CardDescription className="text-slate-400">
                Sign in using your corporate identity provider through AWS IAM Identity Center.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-sky-500 hover:bg-sky-600 text-white font-semibold py-6"
                onClick={handleSSOLogin}
              >
                Connect via SSO <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/60 border-slate-800 backdrop-blur-md">
            <CardHeader>
              <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center mb-4 border border-slate-700">
                <Shield className="h-5 w-5 text-indigo-400" />
              </div>
              <CardTitle className="text-xl text-slate-200">Cross-Account Role</CardTitle>
              <CardDescription className="text-slate-400">
                Assume a specific IAM role across accounts for break-glass or targeted access.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRoleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="roleArn" className="text-slate-300">Role ARN</Label>
                  <Input 
                    id="roleArn" 
                    placeholder="arn:aws:iam::123456789012:role/admin" 
                    value={roleArn}
                    onChange={(e) => setRoleArn(e.target.value)}
                    className="bg-slate-950 border-slate-700 focus-visible:ring-sky-500 text-slate-200"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sessionName" className="text-slate-300">Session Name</Label>
                  <Input 
                    id="sessionName" 
                    placeholder="john.doe" 
                    value={sessionName}
                    onChange={(e) => setSessionName(e.target.value)}
                    className="bg-slate-950 border-slate-700 focus-visible:ring-sky-500 text-slate-200"
                    required
                  />
                </div>
                <Button 
                  type="submit" 
                  variant="outline" 
                  className="w-full border-slate-700 bg-slate-800/50 hover:bg-slate-800 text-slate-200 py-6"
                >
                  Assume Role
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 text-center flex flex-wrap justify-center gap-3 text-xs text-slate-500 font-medium tracking-wide animate-in fade-in duration-1000 delay-300 fill-mode-both">
          <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-900/50 rounded-full border border-slate-800"><Shield className="h-3 w-3 text-green-500" /> Read-only access</span>
          <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-900/50 rounded-full border border-slate-800"><div className="h-2 w-2 rounded-full bg-blue-500" /> Production safe</span>
          <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-900/50 rounded-full border border-slate-800"><Key className="h-3 w-3 text-amber-500" /> All actions audited</span>
        </div>
      </div>
    </div>
  );
}
