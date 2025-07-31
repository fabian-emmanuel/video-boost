"use client";

import { useState } from "react";
import {
  Copy,
  Sparkles,
  Youtube,
  FileText,
  Tags,
  Clapperboard,
  Loader2,
  Download,
  Lightbulb,
  LogOut,
} from "lucide-react";
import Image from "next/image";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/components/auth/AuthProvider";


import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { generateDescriptionFromKeywords } from "@/ai/flows/generate-description-from-keywords";
import { suggestSeoTags } from "@/ai/flows/suggest-seo-tags";
import { suggestThumbnailLayouts } from "@/ai/flows/generate-thumbnail-layouts";
import { generateThumbnailImage } from "@/ai/flows/generate-thumbnail-image";
import { Skeleton } from "@/components/ui/skeleton";

interface Thumbnail {
  layout: string;
  imageUrl: string | null;
  isLoading: boolean;
}

export default function VideoBoostDashboard() {
  const { toast } = useToast();
  const { user } = useAuth();


  const [videoTitle, setVideoTitle] = useState("");
  const [keywords, setKeywords] = useState("");
  const [toneOfVoice, setToneOfVoice] = useState("Casual");

  const [refinedTitle, setRefinedTitle] = useState("");
  const [generatedDescription, setGeneratedDescription] = useState("");
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [thumbnails, setThumbnails] = useState<Thumbnail[]>([]);

  const [isDescriptionLoading, setIsDescriptionLoading] = useState(false);
  const [isTagsLoading, setIsTagsLoading] = useState(false);
  const [isLayoutsLoading, setIsLayoutsLoading] = useState(false);

  const handleGenerateDescription = async () => {
    if (!videoTitle) {
      toast({
        title: "Missing Information",
        description: "Please enter a video title to generate a description.",
        variant: "destructive",
      });
      return;
    }
    setIsDescriptionLoading(true);
    setGeneratedDescription("");
    setRefinedTitle("");
    try {
      const result = await generateDescriptionFromKeywords({
        videoTitle,
        keywords,
        toneOfVoice,
      });
      setGeneratedDescription(result.description);
      setRefinedTitle(result.refinedTitle);
    } catch (error) {
      console.error("Error generating description:", error);
      toast({
        title: "Error",
        description: "Failed to generate description. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDescriptionLoading(false);
    }
  };

  const handleSuggestTags = async () => {
    if (!videoTitle && !generatedDescription && !keywords) {
      toast({
        title: "Missing Content",
        description:
          "Please provide a title, description, or keywords to suggest tags.",
        variant: "destructive",
      });
      return;
    }
    setIsTagsLoading(true);
    setSuggestedTags([]);
    try {
      const result = await suggestSeoTags({
        videoTitle: refinedTitle || videoTitle,
        videoDescription: generatedDescription,
        keywords,
      });
      setSuggestedTags(result.tags);
    } catch (error) {
      console.error("Error suggesting tags:", error);
      toast({
        title: "Error",
        description: "Failed to suggest tags. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsTagsLoading(false);
    }
  };

  const handleSuggestLayouts = async () => {
    if (!videoTitle && !generatedDescription && !keywords) {
      toast({
        title: "Missing Content",
        description:
          "Please provide a title, description, or keywords to suggest layouts.",
        variant: "destructive",
      });
      return;
    }
    setIsLayoutsLoading(true);
    setThumbnails([]);
    try {
      const result = await suggestThumbnailLayouts({
        videoTitle: refinedTitle || videoTitle,
        videoDescription: generatedDescription,
        videoKeywords: keywords,
      });
      const initialThumbnails: Thumbnail[] = result.layouts.map(layout => ({
        layout,
        imageUrl: null,
        isLoading: true,
      }));
      setThumbnails(initialThumbnails);

      // Now, generate images for each layout
      result.layouts.forEach((layout, index) => {
        generateThumbnailImage({
          videoTitle: refinedTitle || videoTitle,
          thumbnailDescription: layout,
        })
          .then(imageResult => {
            setThumbnails(prevThumbnails => {
              const newThumbnails = [...prevThumbnails];
              if (newThumbnails[index]) {
                newThumbnails[index] = {
                  ...newThumbnails[index],
                  imageUrl: imageResult.imageUrl,
                  isLoading: false,
                };
              }
              return newThumbnails;
            });
          })
          .catch(error => {
            console.error(`Error generating image for layout "${layout}":`, error);
            setThumbnails(prevThumbnails => {
              const newThumbnails = [...prevThumbnails];
              if (newThumbnails[index]) {
                newThumbnails[index] = {
                  ...newThumbnails[index],
                  imageUrl: 'https://placehold.co/1280x720.png', // Show a placeholder on error
                  isLoading: false,
                };
              }
              return newThumbnails;
            });
            toast({
              title: "Image Generation Error",
              description: `Failed to create an image for one of the layouts.`,
              variant: "destructive",
            });
          });
      });
    } catch (error) {
      console.error("Error suggesting layouts:", error);
      toast({
        title: "Error",
        description: "Failed to suggest layouts. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLayoutsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Content has been copied to your clipboard.",
    });
  };

  const copyAllTags = () => {
    if (suggestedTags.length > 0) {
      copyToClipboard(suggestedTags.join(", "));
    }
  };

  const downloadImage = (imageUrl: string, title: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    // Sanitize title for filename
    const safeTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `thumbnail_${safeTitle}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({
      title: "Downloading...",
      description: "Your thumbnail is being downloaded.",
    });
  };

  const handleSignOut = async () => {
    try {
      await auth.signOut();
      // The AuthProvider will handle the redirect
    } catch (error) {
      console.error("Error signing out: ", error);
      toast({
        title: "Sign-out Failed",
        description: "Could not sign out. Please try again.",
        variant: "destructive",
      });
    }
  };
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-3">
          <Youtube className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">VideoBoost</h1>
        </div>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || 'User'} />
                        <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user?.displayName}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            {user?.email}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <main className="flex-1 p-4 md:p-8">
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
          <div className="xl:col-span-2">
            <Card className="h-full shadow-lg">
              <CardHeader>
                <CardTitle>Video Details</CardTitle>
                <CardDescription>
                  Enter your video information to generate content.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="video-title">Video Title</Label>
                  <Input
                    id="video-title"
                    placeholder="e.g., My Awesome New Tech Unboxing"
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="keywords">Keywords (Optional)</Label>
                  <Textarea
                    id="keywords"
                    placeholder="e.g., tech, unboxing, gadgets, review"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tone-of-voice">Tone of Voice</Label>
                  <Select value={toneOfVoice} onValueChange={setToneOfVoice}>
                    <SelectTrigger id="tone-of-voice">
                      <SelectValue placeholder="Select a tone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Casual">Casual</SelectItem>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Funny">Funny</SelectItem>
                      <SelectItem value="Enthusiastic">Enthusiastic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col items-stretch gap-4">
                <Button
                  onClick={handleGenerateDescription}
                  disabled={isDescriptionLoading || !videoTitle}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {isDescriptionLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Generate Description & Title
                </Button>
                <Button
                  onClick={handleSuggestLayouts}
                  disabled={isLayoutsLoading || !videoTitle}
                  variant="secondary"
                >
                  {isLayoutsLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Clapperboard className="mr-2 h-4 w-4" />
                  )}
                  Suggest Thumbnail Layouts
                </Button>
                <Button
                  onClick={handleSuggestTags}
                  disabled={isTagsLoading || !videoTitle}
                  variant="secondary"
                >
                  {isTagsLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Tags className="mr-2 h-4 w-4" />
                  )}
                  Suggest SEO Tags
                </Button>
              </CardFooter>
            </Card>
          </div>

          <div className="xl:col-span-3 space-y-8">
            <Card className="shadow-lg">
                <CardHeader className="flex flex-row items-start justify-between">
                  <div className="space-y-1.5">
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-primary" />
                      AI-Refined Title
                    </CardTitle>
                    <CardDescription>
                      A catchy, SEO-friendly title suggestion.
                    </CardDescription>
                  </div>
                  {refinedTitle && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => copyToClipboard(refinedTitle)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {isDescriptionLoading ? (
                    <Skeleton className="h-6 w-full" />
                  ) : (
                    <p className="text-lg font-semibold min-h-[28px]">
                      {refinedTitle ||
                        "Your refined title will appear here."}
                    </p>
                  )}
                </CardContent>
              </Card>

            <Card className="shadow-lg">
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="space-y-1.5">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    AI-Generated Description
                  </CardTitle>
                  <CardDescription>
                    Your SEO-friendly description will appear here.
                  </CardDescription>
                </div>
                {generatedDescription && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => copyToClipboard(generatedDescription)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {isDescriptionLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap min-h-[80px]">
                    {generatedDescription ||
                      "Click 'Generate Description & Title' to start."}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clapperboard className="w-5 h-5 text-primary" />
                  Thumbnail Ideas
                </CardTitle>
                <CardDescription>
                  Visually appealing layouts for your thumbnail.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {(isLayoutsLoading && thumbnails.length === 0) ? (
                  <div className="flex justify-center items-center h-56">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : thumbnails.length > 0 ? (
                  <Carousel className="w-full max-w-lg mx-auto">
                    <CarouselContent>
                      {thumbnails.map((thumbnail, index) => (
                        <CarouselItem key={index}>
                          <Card className="overflow-hidden">
                            <CardContent className="flex flex-col items-center justify-center p-0">
                              <div className="w-full aspect-video bg-muted flex items-center justify-center">
                                {thumbnail.isLoading ? (
                                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                ) : (
                                  thumbnail.imageUrl && (
                                    <Image
                                      src={thumbnail.imageUrl}
                                      data-ai-hint="youtube thumbnail"
                                      alt={thumbnail.layout}
                                      width={1280}
                                      height={720}
                                      className="w-full object-cover"
                                    />
                                  )
                                )}
                              </div>
                              <div className="w-full p-4 flex justify-between items-center gap-4">
                               <p className="text-sm text-left text-muted-foreground flex-1">
                                {thumbnail.layout}
                              </p>
                                {!thumbnail.isLoading && thumbnail.imageUrl && (
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => downloadImage(thumbnail.imageUrl!, thumbnail.layout)}
                                  >
                                    <Download className="h-4 w-4" />
                                    <span className="sr-only">Download Thumbnail</span>
                                  </Button>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                  </Carousel>
                ) : (
                  <div className="text-sm text-center text-muted-foreground h-56 flex items-center justify-center">
                    <p>Click 'Suggest Thumbnail Layouts' to get ideas.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="space-y-1.5">
                  <CardTitle className="flex items-center gap-2">
                    <Tags className="w-5 h-5 text-primary" />
                    SEO Tags
                  </CardTitle>
                  <CardDescription>
                    Boost your video's discoverability with these tags.
                  </CardDescription>
                </div>
                {suggestedTags.length > 0 && (
                  <Button variant="ghost" size="icon" onClick={copyAllTags}>
                    <Copy className="h-4 w-4" />
                  </Button>
                )}
              </CardHeader>
              <CardContent className="min-h-[60px]">
                {isTagsLoading ? (
                  <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-8 w-24 rounded-full" />
                    <Skeleton className="h-8 w-20 rounded-full" />
                    <Skeleton className="h-8 w-32 rounded-full" />
                    <Skeleton className="h-8 w-28 rounded-full" />
                  </div>
                ) : suggestedTags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {suggestedTags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-base py-1 px-3">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Click 'Suggest SEO Tags' to get recommendations.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
