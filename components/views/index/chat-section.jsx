"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import "./chat-section.css";

const TASK_IMAGE_DRAG_TYPE = "application/x-grsai-task-image";
const REFERENCE_IMAGE_DRAG_TYPE = "application/x-grsai-reference-image-index";
const MINIMAX_H3_MODEL = "minimax-h3";
const AGNES_VIDEO_MODEL = "agnes-video-2.5";
const AGNES_VIDEO_FLASH_MODEL = "agnes-video-2.5-flash";
const WAN_VIDEO_MODEL = "wan-3.0";
const HAPPYWAN_VIDEO_MODEL = "happywan";
const VIDEO_MODELS = [
  MINIMAX_H3_MODEL,
  AGNES_VIDEO_MODEL,
  AGNES_VIDEO_FLASH_MODEL,
  WAN_VIDEO_MODEL,
  HAPPYWAN_VIDEO_MODEL,
];
const AGNES_VIDEO_MODELS = [
  AGNES_VIDEO_MODEL,
  AGNES_VIDEO_FLASH_MODEL,
  WAN_VIDEO_MODEL,
  HAPPYWAN_VIDEO_MODEL,
];
const FRAME_VIDEO_MODELS = [MINIMAX_H3_MODEL, ...AGNES_VIDEO_MODELS];
const SHOW_MINIMAX_H3_MODEL = true;
const SHOW_AGNES_VIDEO_MODELS = true;
const SHOW_AGNES_VIDEO_FLASH_MODEL = false;
const REFERENCE_VIDEO_MODELS = [
  AGNES_VIDEO_MODEL,
  WAN_VIDEO_MODEL,
  HAPPYWAN_VIDEO_MODEL,
];
const REFERENCE_VIDEO_OPTION_MODELS = [AGNES_VIDEO_MODEL];
const MAX_REFERENCE_VIDEOS = 5;
const normalizeReferenceVideo = (model, video) =>
  REFERENCE_VIDEO_OPTION_MODELS.includes(model)
    ? {
        url: video.url,
        startSeconds: video.startSeconds ?? 0,
        requireAudio: video.requireAudio ?? false,
      }
    : { url: video.url };
const AGNES_ASPECT_RATIOS = ["16:9", "9:16", "21:9", "4:3", "1:1", "3:4"];
const VIDEO_RESOLUTION_MAP = {
  [MINIMAX_H3_MODEL]: ["480p", "768p", "1080p"],
  [AGNES_VIDEO_MODEL]: ["720p", "1080p", "2K"],
  [AGNES_VIDEO_FLASH_MODEL]: ["720p"],
  [WAN_VIDEO_MODEL]: ["480p", "720p", "1080p"],
  [HAPPYWAN_VIDEO_MODEL]: ["480p", "720p", "1080p"],
};
const VIDEO_MAX_DURATION_MAP = {
  [AGNES_VIDEO_MODEL]: 12,
  [WAN_VIDEO_MODEL]: 30,
  [HAPPYWAN_VIDEO_MODEL]: 45,
};
const VIDEO_MIN_DURATION_MAP = {
  [WAN_VIDEO_MODEL]: 2,
  [HAPPYWAN_VIDEO_MODEL]: 2,
};
const getMaxVideoDuration = (model, resolution) => {
  if (VIDEO_MAX_DURATION_MAP[model]) return VIDEO_MAX_DURATION_MAP[model];
  return resolution === "1080p" ? 10 : 15;
};
const getMinVideoDuration = (model) => VIDEO_MIN_DURATION_MAP[model] || 1;

// Model size support mapping
const MODEL_SIZE_MAP = {
  "gpt-image-2": [
    "auto",
    "1024x1024",
    "1672x941",
    "941x1672",
    "1443x1090",
    "1090x1443",
    "1536x1024",
    "1024x1536",
    "1408x1120",
    "1120x1408",
    "1920x832",
    "832x1920",
    "1792x896",
    "896x1792",
  ],
  "gpt-image-2-vip": [
    "auto",
    "1024x1024",
    "2048x2048",
    "2880x2880",
    "1280x720",
    "2048x1152",
    "3840x2160",
    "720x1280",
    "1152x2048",
    "2160x3840",
    "1152x864",
    "2304x1728",
    "3264x2448",
    "864x1152",
    "1728x2304",
    "2448x3264",
    "1536x1024",
    "2048x1360",
    "3504x2336",
    "1024x1536",
    "1360x2048",
    "2336x3504",
    "1120x896",
    "2240x1792",
    "3200x2560",
    "896x1120",
    "1792x2240",
    "2560x3200",
    "1456x624",
    "2912x1248",
    "3840x1648",
    "624x1456",
    "1248x2912",
    "1648x3840",
    "688x2048",
    "1280x3840",
    "2048x688",
    "3840x1280",
    "1536x768",
    "3072x1536",
    "3840x1920",
    "768x1536",
    "1536x3072",
    "1920x3840",
  ],
  "nano-banana-fast": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
  ],
  "nano-banana-pro": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
  ],
  "nano-banana-pro-vt": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
  ],
  "nano-banana-pro-cl": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
  ],
  "nano-banana-pro-vip": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
  ],
  "nano-banana-pro-4k-vip": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
  ],
  "nano-banana-2": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
    "1:4",
    "4:1",
    "1:8",
    "8:1",
  ],
  "nano-banana-2-cl": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
    "1:4",
    "4:1",
    "1:8",
    "8:1",
  ],
  "nano-banana-2-2k-cl": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
    "1:4",
    "4:1",
    "1:8",
    "8:1",
  ],
  "nano-banana-2-4k-cl": [
    "auto",
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "4:5",
    "5:4",
    "21:9",
    "1:4",
    "4:1",
    "1:8",
    "8:1",
  ],
  [MINIMAX_H3_MODEL]: ["portrait", "landscape", "square"],
  [AGNES_VIDEO_MODEL]: AGNES_ASPECT_RATIOS,
  [AGNES_VIDEO_FLASH_MODEL]: AGNES_ASPECT_RATIOS,
  [WAN_VIDEO_MODEL]: AGNES_ASPECT_RATIOS,
  [HAPPYWAN_VIDEO_MODEL]: AGNES_ASPECT_RATIOS,
};

MODEL_SIZE_MAP["gpt-image-2.5"] = MODEL_SIZE_MAP["gpt-image-2"];
MODEL_SIZE_MAP["gpt-image-2.5-flare"] = MODEL_SIZE_MAP["gpt-image-2-vip"];
MODEL_SIZE_MAP["gpt-image-2.5-sunburst"] = MODEL_SIZE_MAP["gpt-image-2-vip"];
MODEL_SIZE_MAP["gpt-image-2.6"] = MODEL_SIZE_MAP["gpt-image-2.5"];
MODEL_SIZE_MAP["gpt-image-2.6-flare"] = MODEL_SIZE_MAP["gpt-image-2.5-flare"];
MODEL_SIZE_MAP["gpt-image-2.6-sunburst"] = MODEL_SIZE_MAP["gpt-image-2.5-sunburst"];
MODEL_SIZE_MAP["nano-banana-2.1"] = MODEL_SIZE_MAP["nano-banana-2"];
MODEL_SIZE_MAP["nano-banana-3"] = MODEL_SIZE_MAP["nano-banana-2.1"];

const IMAGE_SIZE_MODELS = [
  "nano-banana-pro",
  "nano-banana-pro-vt",
  "nano-banana-pro-cl",
  "nano-banana-pro-vip",
  "nano-banana-pro-4k-vip",
  "nano-banana-2",
  "nano-banana-2.1",
  "nano-banana-3",
  "nano-banana-2-cl",
  "nano-banana-2-2k-cl",
  "nano-banana-2-4k-cl",
];

const getAvailableImageSizes = (model) => {
  if (model === "nano-banana-2-4k-cl" || model === "nano-banana-pro-4k-vip") {
    return ["4K"];
  }
  if (model === "nano-banana-2-2k-cl") {
    return ["2K"];
  }
  if (model === "nano-banana-2-cl" || model === "nano-banana-pro-cl") {
    return ["1K"];
  }
  if (model === "nano-banana-pro-vip") {
    return ["1K", "2K"];
  }
  return ["1K", "2K", "4K"];
};

const MODEL_QUALITY_MAP = {
  "gpt-image-2": ["auto"],
  "gpt-image-2.5": ["auto"],
  "gpt-image-2.6": ["auto"],
  "gpt-image-2-vip": ["auto","low", "medium", "high"],
  "gpt-image-2.5-sunburst": ["auto","low", "medium", "high", "xhigh", "max"],
  "gpt-image-2.5-flare": ["auto","low", "medium", "high", "xhigh", "max"],
  "gpt-image-2.6-sunburst": ["auto","low", "medium", "high", "xhigh", "max"],
  "gpt-image-2.6-flare": ["auto","low", "medium", "high", "xhigh", "max"],
};

const getAvailableQualities = (model) => MODEL_QUALITY_MAP[model] || [];

const MODEL_OUTPUT_FORMAT_MAP = {
  "gpt-image-2.6": ["png", "gif", "svg"],
  "gpt-image-2.6-flare": ["png", "gif"],
  "gpt-image-2.6-sunburst": ["png", "gif"],
};

const getAvailableOutputFormats = (model) =>
  MODEL_OUTPUT_FORMAT_MAP[model] || [];

// 像素尺寸对应的展示标签（比例、K 等级）
const SIZE_LABEL_MAP = {
  "gpt-image-2": {
    "1024x1024": "1024x1024 (1:1)",
    "1672x941": "1672x941 (16:9)",
    "941x1672": "941x1672 (9:16)",
    "1443x1090": "1443x1090 (4:3)",
    "1090x1443": "1090x1443 (3:4)",
    "1536x1024": "1536x1024 (3:2)",
    "1024x1536": "1024x1536 (2:3)",
    "1408x1120": "1408x1120 (5:4)",
    "1120x1408": "1120x1408 (4:5)",
    "1920x832": "1920x832 (21:9)",
    "832x1920": "832x1920 (9:21)",
    "1792x896": "1792x896 (2:1)",
    "896x1792": "896x1792 (1:2)",
  },
  "gpt-image-2-vip": {
    "1024x1024": "1024x1024 (1:1, 1K)",
    "2048x2048": "2048x2048 (1:1, 2K)",
    "2880x2880": "2880x2880 (1:1, 4K)",
    "1280x720": "1280x720 (16:9, 1K)",
    "2048x1152": "2048x1152 (16:9, 2K)",
    "3840x2160": "3840x2160 (16:9, 4K)",
    "720x1280": "720x1280 (9:16, 1K)",
    "1152x2048": "1152x2048 (9:16, 2K)",
    "2160x3840": "2160x3840 (9:16, 4K)",
    "1152x864": "1152x864 (4:3, 1K)",
    "2304x1728": "2304x1728 (4:3, 2K)",
    "3264x2448": "3264x2448 (4:3, 4K)",
    "864x1152": "864x1152 (3:4, 1K)",
    "1728x2304": "1728x2304 (3:4, 2K)",
    "2448x3264": "2448x3264 (3:4, 4K)",
    "1536x1024": "1536x1024 (3:2, 1K)",
    "2048x1360": "2048x1360 (3:2, 2K)",
    "3504x2336": "3504x2336 (3:2, 4K)",
    "1024x1536": "1024x1536 (2:3, 1K)",
    "1360x2048": "1360x2048 (2:3, 2K)",
    "2336x3504": "2336x3504 (2:3, 4K)",
    "1120x896": "1120x896 (5:4, 1K)",
    "2240x1792": "2240x1792 (5:4, 2K)",
    "3200x2560": "3200x2560 (5:4, 4K)",
    "896x1120": "896x1120 (4:5, 1K)",
    "1792x2240": "1792x2240 (4:5, 2K)",
    "2560x3200": "2560x3200 (4:5, 4K)",
    "1456x624": "1456x624 (21:9, 1K)",
    "2912x1248": "2912x1248 (21:9, 2K)",
    "3840x1648": "3840x1648 (21:9, 4K)",
    "624x1456": "624x1456 (9:21, 1K)",
    "1248x2912": "1248x2912 (9:21, 2K)",
    "1648x3840": "1648x3840 (9:21, 4K)",
    "688x2048": "688x2048 (1:3, 2K)",
    "1280x3840": "1280x3840 (1:3, 4K)",
    "2048x688": "2048x688 (3:1, 2K)",
    "3840x1280": "3840x1280 (3:1, 4K)",
    "1536x768": "1536x768 (2:1, 1K)",
    "3072x1536": "3072x1536 (2:1, 2K)",
    "3840x1920": "3840x1920 (2:1, 4K)",
    "768x1536": "768x1536 (1:2, 1K)",
    "1536x3072": "1536x3072 (1:2, 2K)",
    "1920x3840": "1920x3840 (1:2, 4K)",
  },
};

SIZE_LABEL_MAP["gpt-image-2.5"] = SIZE_LABEL_MAP["gpt-image-2"];
SIZE_LABEL_MAP["gpt-image-2.5-flare"] = SIZE_LABEL_MAP["gpt-image-2-vip"];
SIZE_LABEL_MAP["gpt-image-2.5-sunburst"] = SIZE_LABEL_MAP["gpt-image-2-vip"];
SIZE_LABEL_MAP["gpt-image-2.6"] = SIZE_LABEL_MAP["gpt-image-2.5"];
SIZE_LABEL_MAP["gpt-image-2.6-flare"] = SIZE_LABEL_MAP["gpt-image-2.5-flare"];
SIZE_LABEL_MAP["gpt-image-2.6-sunburst"] = SIZE_LABEL_MAP["gpt-image-2.5-sunburst"];

// 根据模型与尺寸获取展示标签（仍使用原始尺寸值发送请求）
const getSizeLabel = (model, size) => {
  if (!size) return size;
  return SIZE_LABEL_MAP[model]?.[size] || size;
};

const Home = ({
  drawData,
  setDrawData,
  handleImageUpload,
  handleAudioUpload,
  handleTaskImageDrop,
  onGenerate,
  isGenerate,
}) => {
  const [uploading, setUploading] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [draggedReferenceImageIndex, setDraggedReferenceImageIndex] =
    useState(null);
  const [referenceImageDropIndex, setReferenceImageDropIndex] = useState(null);
  const isVideoModel = VIDEO_MODELS.includes(drawData.model);
  const isReferenceVideoModel = REFERENCE_VIDEO_MODELS.includes(drawData.model);
  const hasReferenceVideoOptions = REFERENCE_VIDEO_OPTION_MODELS.includes(
    drawData.model,
  );
  const referenceVideos = isReferenceVideoModel ? drawData.videos || [] : [];
  const isFrameVideoModel = FRAME_VIDEO_MODELS.includes(drawData.model);
  const availableResolutions = VIDEO_RESOLUTION_MAP[drawData.model] || [];

  useEffect(() => {
    const handlePaste = (event) => {
      const imageFiles = Array.from(event.clipboardData?.items || [])
        .filter(
          (item) => item.kind === "file" && item.type.startsWith("image/"),
        )
        .map((item) => item.getAsFile())
        .filter(Boolean);

      if (imageFiles.length === 0) return;

      event.preventDefault();
      handleImageUpload({ target: { files: imageFiles } });
    };

    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [handleImageUpload]);

  const availableImageSizes = getAvailableImageSizes(drawData.model);
  const currentImageSize = availableImageSizes.includes(drawData.imageSize)
    ? drawData.imageSize
    : availableImageSizes[0];

  useEffect(() => {
    if (!IMAGE_SIZE_MODELS.includes(drawData.model)) return;
    if (drawData.imageSize === currentImageSize) return;

    setDrawData((prev) => ({ ...prev, imageSize: currentImageSize }));
  }, [currentImageSize, drawData.imageSize, drawData.model, setDrawData]);

  const availableQualities = getAvailableQualities(drawData.model);
  const currentQuality = availableQualities.includes(drawData.quality)
    ? drawData.quality
    : availableQualities[0];

  useEffect(() => {
    if (drawData.quality === currentQuality) return;

    setDrawData((prev) => ({ ...prev, quality: currentQuality }));
  }, [currentQuality, drawData.quality, setDrawData]);

  const availableOutputFormats = getAvailableOutputFormats(drawData.model);
  const currentOutputFormat = availableOutputFormats.includes(
    drawData.outputFormat,
  )
    ? drawData.outputFormat
    : availableOutputFormats[0];

  useEffect(() => {
    if (drawData.outputFormat === currentOutputFormat) return;

    setDrawData((prev) => ({ ...prev, outputFormat: currentOutputFormat }));
  }, [currentOutputFormat, drawData.outputFormat, setDrawData]);

  const handleFrameUpload = (file, field) => {
    if (!file) return;
    if (
      !["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(
        file.type,
      )
    ) {
      alert("首尾帧只支持 JPG、JPEG、PNG 和 WebP 格式");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("首尾帧图片大小必须小于 10MB");
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      setDrawData((prev) => ({
        ...prev,
        [field]: event.target.result,
      }));
      setUploading(false);
    };
    reader.onerror = () => {
      setUploading(false);
      alert("读取首尾帧图片失败");
    };
    reader.readAsDataURL(file);
  };

  const updateReferenceVideo = (index, changes) => {
    setDrawData((prev) => ({
      ...prev,
      videos: (prev.videos || []).map((video, i) =>
        i === index ? { ...video, ...changes } : video,
      ),
    }));
  };

  const addReferenceVideos = (urls) => {
    setDrawData((prev) => {
      const videos = prev.videos || [];
      const remaining = MAX_REFERENCE_VIDEOS - videos.length;
      if (remaining <= 0) return prev;
      return {
        ...prev,
        videos: [
          ...videos,
          ...urls
            .slice(0, remaining)
            .map((url) => normalizeReferenceVideo(prev.model, { url })),
        ],
      };
    });
  };

  const handleReferenceVideoUpload = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    if (referenceVideos.length + files.length > MAX_REFERENCE_VIDEOS) {
      alert(`最多只能添加${MAX_REFERENCE_VIDEOS}个参考视频`);
      return;
    }
    if (files.some((file) => !file.type.startsWith("video/"))) {
      alert("请选择有效的视频文件");
      return;
    }

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => addReferenceVideos([e.target.result]);
      reader.onerror = () => alert(`读取视频 ${file.name} 失败`);
      reader.readAsDataURL(file);
    });
  };

  const handleReferenceImageDrop = (event, targetIndex) => {
    const transferredValue = event.dataTransfer.getData(
      REFERENCE_IMAGE_DRAG_TYPE,
    );
    const transferredIndex =
      transferredValue === "" ? null : Number(transferredValue);
    const sourceIndex = Number.isInteger(transferredIndex)
      ? transferredIndex
      : draggedReferenceImageIndex;

    if (sourceIndex === null) return;

    event.preventDefault();
    event.stopPropagation();

    if (sourceIndex !== targetIndex) {
      setDrawData((prev) => {
        if (
          sourceIndex < 0 ||
          sourceIndex >= prev.urls.length ||
          targetIndex < 0 ||
          targetIndex >= prev.urls.length
        ) {
          return prev;
        }

        const urls = [...prev.urls];
        const [movedImage] = urls.splice(sourceIndex, 1);
        urls.splice(targetIndex, 0, movedImage);
        return { ...prev, urls };
      });
    }

    setDraggedReferenceImageIndex(null);
    setReferenceImageDropIndex(null);
  };

  // Get available sizes for the current model
  const getAvailableSizes = (model) => {
    return MODEL_SIZE_MAP[model] || ["auto"];
  };

  // Handle model change and update size if needed
  const handleModelChange = (newModel) => {
    const availableSizes = getAvailableSizes(newModel);
    const currentSize = drawData.size;

    // If current size is not available for the new model, use the first available size
    const newSize = availableSizes.includes(currentSize)
      ? currentSize
      : availableSizes[0];

    const newData = { ...drawData, model: newModel, size: newSize };
    if (VIDEO_MODELS.includes(newModel)) {
      const availableResolutions = VIDEO_RESOLUTION_MAP[newModel];
      newData.resolution = availableResolutions.includes(drawData.resolution)
        ? drawData.resolution
        : availableResolutions[0];
      newData.duration = Math.max(
        getMinVideoDuration(newModel),
        Math.min(
          drawData.duration || 10,
          getMaxVideoDuration(newModel, newData.resolution)
        )
      );
      newData.audios = drawData.audios || [];
      newData.seed = drawData.seed ?? 0;
    }
    if (FRAME_VIDEO_MODELS.includes(newModel)) {
      newData.firstFrame = drawData.firstFrame || "";
      newData.lastFrame = drawData.lastFrame || "";
    }
    if (REFERENCE_VIDEO_MODELS.includes(newModel)) {
      newData.videos = REFERENCE_VIDEO_MODELS.includes(drawData.model)
        ? (drawData.videos || []).map((video) =>
            normalizeReferenceVideo(newModel, video),
          )
        : [];
    } else if (AGNES_VIDEO_MODELS.includes(newModel)) {
      newData.videos = [];
    }
    if (IMAGE_SIZE_MODELS.includes(newModel)) {
      const availableImageSizes = getAvailableImageSizes(newModel);
      newData.imageSize = availableImageSizes.includes(drawData.imageSize)
        ? drawData.imageSize
        : availableImageSizes[0];
    }
    const availableQualities = getAvailableQualities(newModel);
    newData.quality = availableQualities.includes(drawData.quality)
      ? drawData.quality
      : availableQualities[0];
    const availableOutputFormats = getAvailableOutputFormats(newModel);
    newData.outputFormat = availableOutputFormats.includes(drawData.outputFormat)
      ? drawData.outputFormat
      : availableOutputFormats[0];

    setDrawData(newData);
  };

  // Render size icon based on aspect ratio
  const renderSizeIcon = (size) => {
    if (size === "auto") {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="16 17 21 12 16 7" />
          <polyline points="8 7 3 12 8 17" />
          <line x1="10" x2="14" y1="12" y2="12" />
        </svg>
      );
    }

    if (["portrait", "landscape", "square"].includes(size)) {
      const dimensions = {
        portrait: [12, 20],
        landscape: [20, 12],
        square: [18, 18],
      };
      const [boxWidth, boxHeight] = dimensions[size];
      return (
        <div
          className="border-[1.5px] border-solid border-current bg-transparent"
          style={{ width: boxWidth, height: boxHeight }}
        />
      );
    }

    // Calculate width and height based on aspect ratio or pixel dimensions
    const separator = size.includes("x") ? "x" : ":";
    const [width, height] = size.split(separator).map(Number);
    const maxSize = 20;
    const ratio = width / height;

    let boxWidth, boxHeight;
    if (ratio > 1) {
      boxWidth = maxSize;
      boxHeight = maxSize / ratio;
    } else {
      boxHeight = maxSize;
      boxWidth = maxSize * ratio;
    }

    return (
      <div
        className="border-[1.5px] border-solid border-current bg-transparent"
        style={{
          width: `${boxWidth}px`,
          height: `${boxHeight}px`,
          minWidth: `${boxWidth}px`,
          minHeight: `${boxHeight}px`,
        }}
      ></div>
    );
  };

  return (
    <>
      <div className="upload flex-1">
        {drawData.urls.length > 0 && (
          <div className="mt-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {drawData.urls.map((image, index) => (
                <div
                  key={index}
                  draggable
                  title="拖动以调整参考图顺序"
                  className={`relative images aspect-square cursor-grab overflow-hidden rounded-lg border border-border transition-all duration-300 hover:shadow-lg hover:scale-105 hover:border-primary active:cursor-grabbing animate-fadeIn ${
                    draggedReferenceImageIndex === index ? "border-primary" : ""
                  } ${
                    referenceImageDropIndex === index &&
                    draggedReferenceImageIndex !== index
                      ? "ring-2 ring-primary ring-offset-2"
                      : ""
                  }`}
                  style={{
                    opacity: 0,
                    animation: `fadeIn 0.5s ease-in-out ${
                      index * 100
                    }ms forwards`,
                  }}
                  onDragStart={(event) => {
                    setDraggedReferenceImageIndex(index);
                    setReferenceImageDropIndex(index);
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData(
                      REFERENCE_IMAGE_DRAG_TYPE,
                      String(index),
                    );
                  }}
                  onDragEnter={(event) => {
                    if (draggedReferenceImageIndex === null) return;
                    event.preventDefault();
                    setReferenceImageDropIndex(index);
                  }}
                  onDragOver={(event) => {
                    if (draggedReferenceImageIndex === null) return;
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                  }}
                  onDrop={(event) => handleReferenceImageDrop(event, index)}
                  onDragEnd={() => {
                    setDraggedReferenceImageIndex(null);
                    setReferenceImageDropIndex(null);
                  }}
                >
                  <img
                    src={image}
                    alt={`Uploaded ${index + 1}`}
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute left-2 top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-black/60 px-1.5 text-xs font-medium text-white pointer-events-none">
                    {index + 1}
                  </span>
                  <button
                    onClick={() => {
                      setDrawData((prev) => ({
                        ...prev,
                        urls: prev.urls.filter((_, i) => i !== index),
                      }));
                    }}
                    className="absolute close-btn opacity-0 cursor-pointer top-2 right-2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full p-1 transition-all duration-300 group-hover:opacity-100"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                  <div className="absolute inset-0 bg-transparent hover:bg-black hover:bg-opacity-10 transition-all duration-300 pointer-events-none"></div>
                  <style jsx>{`
                    @keyframes fadeIn {
                      from {
                        opacity: 0;
                        transform: translateY(10px);
                      }
                      to {
                        opacity: 1;
                        transform: translateY(0);
                      }
                    }
                  `}</style>
                </div>
              ))}
            </div>
          </div>
        )}
        <div
          className={`border-2 mt-4 m-auto border-dashed ${
            drawData.urls.length > 0 ? "border-gray-300" : "border-primary/50"
          } rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer`}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
            e.currentTarget.classList.add("border-primary", "bg-primary/10");
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove("border-primary", "bg-primary/10");
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove("border-primary", "bg-primary/10");

            const taskImageUrl = e.dataTransfer.getData(TASK_IMAGE_DRAG_TYPE);
            if (taskImageUrl) {
              handleTaskImageDrop(taskImageUrl);
              return;
            }

            const files = Array.from(e.dataTransfer.files);
            if (files.some((file) => file.type.startsWith("image/"))) {
              const imageFiles = files.filter((file) =>
                file.type.startsWith("image/"),
              );
              const event = { target: { files: imageFiles } };
              handleImageUpload(event);
            }
          }}
        >
          <input
            type="file"
            id="image-upload"
            className="hidden"
            accept="image/*"
            onChange={(e) => {
              handleImageUpload(e);
              // Reset the input value after upload to allow selecting the same file again
              e.target.value = null;
            }}
            multiple
          />
          <label htmlFor="image-upload" className="cursor-pointer">
            <div className="flex flex-col items-center justify-center">
              {uploading ? (
                <>
                  <div className="w-12 mb-3 relative">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-12 w-12 text-primary animate-pulse"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center">
                      <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  </div>
                  <p className="text-lg font-medium text-primary animate-bounce">
                    Uploading...
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Please wait while we process your image
                  </p>
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8 text-primary/70 mb-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  {!uploading && drawData.urls.length > 0 ? (
                    <div className="flex flex-col items-center">
                      <p className="text-primary">点击添加更多图像</p>
                    </div>
                  ) : (
                    <>
                      <p className="text-lg font-medium text-primary/70">
                        点击上传图像
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        或拖放图像到这里，也可以直接粘贴
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        支持 JPG, JPEG, PNG, WEBP 格式
                      </p>
                    </>
                  )}
                  <p className="mt-3 rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
                    提示：可以从左侧任务区拖动图片素材到这里
                  </p>
                </>
              )}
            </div>
          </label>
        </div>

        <div className="mt-3 text-sm text-foreground font-bold flex items-center justify-center">
          <div className="flex items-center gap-2 my-6">
            <svg
              className="h-5 w-5 text-primary"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            <span>
              {isVideoModel
                ? "输入指令并添加可选素材以生成视频"
                : "上传图像进行编辑或输入指令以生成新图像"}
            </span>
          </div>
        </div>
      </div>
      {/* Seed Input */}
      <div className="mb-6">
        <div className="mb-3">
          <div className="text-sm font-medium mb-2 text-foreground">
            模型选项
          </div>
          <Select value={drawData.model} onValueChange={handleModelChange}>
            <SelectTrigger className="w-full h-11 bg-input border-primary/50">
              <SelectValue>
                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 1v6m0 6v6m9-9h-6m-6 0H3" />
                  </svg>
                  <span>{drawData.model}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gpt-image-2">
                <div className="flex items-center gap-2">
                  <span>gpt-image-2</span>
                </div>
              </SelectItem>
              <SelectItem value="gpt-image-2-vip">
                <div className="flex items-center gap-2">
                  <span>gpt-image-2-vip</span>
                </div>
              </SelectItem>
              <SelectItem value="gpt-image-2.5">
                <div className="flex items-center gap-2">
                  <span>gpt-image-2.5</span>
                </div>
              </SelectItem>
              <SelectItem value="gpt-image-2.5-flare">
                <div className="flex items-center gap-2">
                  <span>gpt-image-2.5-flare</span>
                </div>
              </SelectItem>
              <SelectItem value="gpt-image-2.5-sunburst">
                <div className="flex items-center gap-2">
                  <span>gpt-image-2.5-sunburst</span>
                </div>
              </SelectItem>
              <SelectItem value="gpt-image-2.6">
                <div className="flex items-center gap-2">
                  <span>gpt-image-2.6</span>
                </div>
              </SelectItem>
              <SelectItem value="gpt-image-2.6-flare">
                <div className="flex items-center gap-2">
                  <span>gpt-image-2.6-flare</span>
                </div>
              </SelectItem>
              <SelectItem value="gpt-image-2.6-sunburst">
                <div className="flex items-center gap-2">
                  <span>gpt-image-2.6-sunburst</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-fast">
                <div className="flex items-center gap-2">
                  <span>nano-banana-fast</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-pro">
                <div className="flex items-center gap-2">
                  <span>nano-banana-pro</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-pro-vt">
                <div className="flex items-center gap-2">
                  <span>nano-banana-pro-vt</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-pro-cl">
                <div className="flex items-center gap-2">
                  <span>nano-banana-pro-cl</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-pro-vip">
                <div className="flex items-center gap-2">
                  <span>nano-banana-pro-vip</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-pro-4k-vip">
                <div className="flex items-center gap-2">
                  <span>nano-banana-pro-4k-vip</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-2">
                <div className="flex items-center gap-2">
                  <span>nano-banana-2</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-2.1">
                <div className="flex items-center gap-2">
                  <span>nano-banana-2.1</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-3">
                <div className="flex items-center gap-2">
                  <span>nano-banana-3</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-2-cl">
                <div className="flex items-center gap-2">
                  <span>nano-banana-2-cl</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-2-2k-cl">
                <div className="flex items-center gap-2">
                  <span>nano-banana-2-2k-cl</span>
                </div>
              </SelectItem>
              <SelectItem value="nano-banana-2-4k-cl">
                <div className="flex items-center gap-2">
                  <span>nano-banana-2-4k-cl</span>
                </div>
              </SelectItem>
              {SHOW_MINIMAX_H3_MODEL && (
                <SelectItem value={MINIMAX_H3_MODEL}>
                  <div className="flex items-center gap-2">
                    <span>minimax-h3（视频）</span>
                  </div>
                </SelectItem>
              )}
              {SHOW_AGNES_VIDEO_MODELS && (
                <>
                  <SelectItem value={AGNES_VIDEO_MODEL}>
                    <div className="flex items-center gap-2">
                      <span>agnes-video-2.5（视频）</span>
                    </div>
                  </SelectItem>
                  {SHOW_AGNES_VIDEO_FLASH_MODEL && (
                    <SelectItem value={AGNES_VIDEO_FLASH_MODEL}>
                      <div className="flex items-center gap-2">
                        <span>agnes-video-2.5-flash（视频）</span>
                      </div>
                    </SelectItem>
                  )}
                  <SelectItem value={WAN_VIDEO_MODEL}>
                    <div className="flex items-center gap-2">
                      <span>wan-3.0（视频）</span>
                    </div>
                  </SelectItem>
                  <SelectItem value={HAPPYWAN_VIDEO_MODEL}>
                    <div className="flex items-center gap-2">
                      <span>happywan（视频）</span>
                    </div>
                  </SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
          {isVideoModel && (
            <p className="mt-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-300">
              备注：需要专业提示词精确控制来使用。
            </p>
          )}
        </div>
        <div className="mb-3">
          <div className="text-sm font-medium mb-2 text-foreground">
            尺寸选项
          </div>
          <Select
            value={drawData.size}
            onValueChange={(value) => setDrawData({ ...drawData, size: value })}
          >
            <SelectTrigger className="w-full h-11 bg-input border-primary/50">
              <SelectValue>
                <div className="flex items-center gap-2">
                  {renderSizeIcon(drawData.size)}
                  <span>{getSizeLabel(drawData.model, drawData.size)}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {getAvailableSizes(drawData.model).map((size) => (
                <SelectItem key={size} value={size}>
                  <div className="flex items-center gap-2">
                    {renderSizeIcon(size)}
                    <span>{getSizeLabel(drawData.model, size)}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {/* Image Size option for nano-banana-pro model */}
        {IMAGE_SIZE_MODELS.includes(drawData.model) && (
          <div className="mb-3">
            <div className="text-sm font-medium mb-2 text-foreground">
              imageSize参数
            </div>
            <Select
              value={currentImageSize}
              onValueChange={(value) =>
                setDrawData({ ...drawData, imageSize: value })
              }
            >
              <SelectTrigger className="w-full h-11 bg-input border-primary/50">
                <SelectValue>
                  <div className="flex items-center gap-2">
                    <span>{currentImageSize}</span>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {availableImageSizes.map((imageSize) => (
                  <SelectItem key={imageSize} value={imageSize}>
                    <div className="flex items-center gap-2">
                      <span>{imageSize}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {availableQualities.length > 0 && (
          <div className="mb-3">
            <div className="text-sm font-medium mb-2 text-foreground">
              quality参数
            </div>
            <Select
              value={currentQuality}
              onValueChange={(value) =>
                setDrawData({ ...drawData, quality: value })
              }
            >
              <SelectTrigger className="w-full h-11 bg-input border-primary/50">
                <SelectValue>
                  <div className="flex items-center gap-2">
                    <span>{currentQuality}</span>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {availableQualities.map((quality) => (
                  <SelectItem key={quality} value={quality}>
                    <div className="flex items-center gap-2">
                      <span>{quality}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {availableOutputFormats.length > 0 && (
          <div className="mb-3">
            <div className="text-sm font-medium mb-2 text-foreground">
              outputFormat参数
            </div>
            <Select
              value={currentOutputFormat}
              onValueChange={(value) =>
                setDrawData({ ...drawData, outputFormat: value })
              }
            >
              <SelectTrigger className="w-full h-11 bg-input border-primary/50">
                <SelectValue>
                  <div className="flex items-center gap-2">
                    <span>{currentOutputFormat}</span>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {availableOutputFormats.map((outputFormat) => (
                  <SelectItem key={outputFormat} value={outputFormat}>
                    <div className="flex items-center gap-2">
                      <span>{outputFormat}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {isVideoModel && (
          <>
            <div className="mb-3">
              <div className="text-sm font-medium mb-2 text-foreground">
                分辨率
              </div>
              <Select
                value={drawData.resolution}
                onValueChange={(resolution) =>
                  setDrawData((prev) => ({
                    ...prev,
                    resolution,
                    duration:
                      Number(prev.duration) >
                      getMaxVideoDuration(prev.model, resolution)
                        ? getMaxVideoDuration(prev.model, resolution)
                        : prev.duration,
                  }))
                }
              >
                <SelectTrigger className="w-full h-11 bg-input border-primary/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableResolutions.map((resolution) => (
                    <SelectItem key={resolution} value={resolution}>
                      {resolution}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="mb-3">
              <div>
                <label
                  htmlFor="minimax-duration"
                  className="block text-sm font-medium mb-2 text-foreground"
                >
                  视频时长（秒）
                </label>
                <Input
                  id="minimax-duration"
                  type="number"
                  min={getMinVideoDuration(drawData.model)}
                  max={getMaxVideoDuration(drawData.model, drawData.resolution)}
                  step={1}
                  value={drawData.duration}
                  onChange={(event) =>
                    setDrawData({
                      ...drawData,
                      duration: event.target.value,
                    })
                  }
                  className="h-11 bg-input border-primary/50"
                />
              </div>
            </div>
            <div className="mb-3">
              <label
                htmlFor="minimax-seed"
                className="block text-sm font-medium mb-2 text-foreground"
              >
                Seed 种子
              </label>
              <Input
                id="minimax-seed"
                type="number"
                min={0}
                max={2147483647}
                step={1}
                value={drawData.seed}
                placeholder="0 表示每次随机"
                onChange={(event) =>
                  setDrawData({
                    ...drawData,
                    seed: Number(event.target.value),
                  })
                }
                className="h-11 bg-input border-primary/50"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                输入 0 将随机生成 Seed，输入 1~2147483647 可固定生成结果
              </p>
            </div>
            {isFrameVideoModel && (
              <>
                <div className="mb-3 rounded-lg border border-primary/30 p-3">
                  <div className="mb-3">
                    <div className="text-sm font-medium text-foreground">
                      首尾帧图片
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      可分别上传首帧和尾帧，支持 JPG、PNG、WebP，单张不超过 10MB
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      ["firstFrame", "首帧"],
                      ["lastFrame", "尾帧"],
                    ].map(([field, label]) => (
                      <div
                        key={field}
                        className="rounded-md border border-dashed border-primary/40 p-3"
                        onDragOver={(event) => {
                          event.preventDefault();
                          event.dataTransfer.dropEffect = "copy";
                        }}
                        onDrop={(event) => {
                          event.preventDefault();
                          const taskImageUrl =
                            event.dataTransfer.getData(TASK_IMAGE_DRAG_TYPE);
                          if (taskImageUrl) {
                            setDrawData((prev) => ({
                              ...prev,
                              [field]: taskImageUrl,
                            }));
                            return;
                          }
                          const file = Array.from(
                            event.dataTransfer.files,
                          ).find((item) => item.type.startsWith("image/"));
                          handleFrameUpload(file, field);
                        }}
                      >
                        <div className="mb-2 text-sm font-medium">{label}</div>
                        {drawData[field] ? (
                          <div className="relative mb-2 aspect-video overflow-hidden rounded-md border border-border">
                            <img
                              src={drawData[field]}
                              alt={`${label}预览`}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              aria-label={`删除${label}`}
                              onClick={() =>
                                setDrawData((prev) => ({
                                  ...prev,
                                  [field]: "",
                                }))
                              }
                              className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-1 text-xs text-white hover:bg-black/80"
                            >
                              删除
                            </button>
                          </div>
                        ) : (
                          <div className="mb-2 flex aspect-video items-center justify-center rounded-md bg-muted/50 text-xs text-muted-foreground">
                            可上传或从左侧任务区拖入
                          </div>
                        )}
                        <Input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploading}
                          onChange={(event) => {
                            handleFrameUpload(event.target.files?.[0], field);
                            event.target.value = "";
                          }}
                          className="h-11 bg-input border-primary/50"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {isReferenceVideoModel && (
                  <div className="mb-3 rounded-lg border border-primary/30 p-3">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-sm font-medium text-foreground">
                        参考视频
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {referenceVideos.length}/{MAX_REFERENCE_VIDEOS}
                      </span>
                    </div>
                    {referenceVideos.length > 0 && (
                      <div className="space-y-2 mb-3">
                        {referenceVideos.map((video, index) => (
                          <div
                            key={`${video.url.slice(0, 32)}-${index}`}
                            className="rounded-md border border-border/60 p-2"
                          >
                            <div className="flex items-center gap-2">
                              <video
                                controls
                                preload="metadata"
                                src={video.url}
                                className="max-h-40 min-w-0 flex-1 rounded-md border border-border bg-black"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                className="h-9 shrink-0"
                                onClick={() =>
                                  setDrawData((prev) => ({
                                    ...prev,
                                    videos: prev.videos.filter(
                                      (_, i) => i !== index,
                                    ),
                                  }))
                                }
                              >
                                删除
                              </Button>
                            </div>
                            {hasReferenceVideoOptions && (
                              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                  <label
                                    htmlFor={`reference-video-start-seconds-${index}`}
                                    className="mb-2 block text-sm font-medium text-foreground"
                                  >
                                    从指定秒数开始读取
                                  </label>
                                  <Input
                                    id={`reference-video-start-seconds-${index}`}
                                    type="number"
                                    min={0}
                                    step="any"
                                    value={video.startSeconds ?? 0}
                                    onChange={(event) =>
                                      updateReferenceVideo(index, {
                                        startSeconds: event.target.value,
                                      })
                                    }
                                    className="h-11 bg-input border-primary/50"
                                  />
                                </div>
                                <div>
                                  <div className="mb-2 text-sm font-medium text-foreground">
                                    必须包含音轨
                                  </div>
                                  <Select
                                    value={String(video.requireAudio ?? false)}
                                    onValueChange={(value) =>
                                      updateReferenceVideo(index, {
                                        requireAudio: value === "true",
                                      })
                                    }
                                  >
                                    <SelectTrigger className="h-11 w-full bg-input border-primary/50">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="false">否</SelectItem>
                                      <SelectItem value="true">是</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    <Input
                      type="file"
                      accept="video/*"
                      multiple
                      disabled={referenceVideos.length >= MAX_REFERENCE_VIDEOS}
                      onChange={(event) => {
                        handleReferenceVideoUpload(event);
                        event.target.value = "";
                      }}
                      className="h-11 bg-input border-primary/50"
                    />
                    <div className="flex flex-col sm:flex-row gap-2 mt-2">
                      <Input
                        type="url"
                        value={videoUrl}
                        placeholder="或输入视频 URL"
                        disabled={referenceVideos.length >= MAX_REFERENCE_VIDEOS}
                        onChange={(event) => setVideoUrl(event.target.value)}
                        className="h-11 flex-1 bg-input border-primary/50"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={
                          !videoUrl.trim() ||
                          referenceVideos.length >= MAX_REFERENCE_VIDEOS
                        }
                        onClick={() => {
                          try {
                            const url = new URL(videoUrl.trim());
                            if (!["http:", "https:"].includes(url.protocol)) {
                              throw new Error();
                            }
                            addReferenceVideos([url.toString()]);
                            setVideoUrl("");
                          } catch {
                            alert("请输入有效的 HTTP(S) 视频链接");
                          }
                        }}
                      >
                        添加链接
                      </Button>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      支持 Base64 文件或 URL，最多 {MAX_REFERENCE_VIDEOS}{" "}
                      个视频
                    </p>
                  </div>
                )}
              </>
            )}
            <div className="mb-3 rounded-lg border border-primary/30 p-3">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-sm font-medium text-foreground">
                  参考音频
                </span>
                <span className="text-xs text-muted-foreground">
                  {drawData.audios.length}/3
                </span>
              </div>
              {drawData.audios.length > 0 && (
                <div className="space-y-2 mb-3">
                  {drawData.audios.map((audio, index) => (
                    <div
                      key={`${audio.slice(0, 32)}-${index}`}
                      className="flex items-center gap-2"
                    >
                      <audio
                        controls
                        preload="metadata"
                        src={audio}
                        className="h-9 min-w-0 flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="h-9 shrink-0"
                        onClick={() =>
                          setDrawData((prev) => ({
                            ...prev,
                            audios: prev.audios.filter((_, i) => i !== index),
                          }))
                        }
                      >
                        删除
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  type="file"
                  accept="audio/*,.wav,audio/wav,audio/x-wav"
                  multiple
                  disabled={drawData.audios.length >= 3}
                  onChange={(event) => {
                    handleAudioUpload(event);
                    event.target.value = "";
                  }}
                  className="h-11 flex-1 bg-input border-primary/50"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2 mt-2">
                <Input
                  type="url"
                  value={audioUrl}
                  placeholder="或输入音频 URL"
                  disabled={drawData.audios.length >= 3}
                  onChange={(event) => setAudioUrl(event.target.value)}
                  className="h-11 flex-1 bg-input border-primary/50"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={!audioUrl.trim() || drawData.audios.length >= 3}
                  onClick={() => {
                    try {
                      const url = new URL(audioUrl.trim());
                      if (!["http:", "https:"].includes(url.protocol)) {
                        throw new Error();
                      }
                      setDrawData((prev) => ({
                        ...prev,
                        audios: [...prev.audios, url.toString()],
                      }));
                      setAudioUrl("");
                    } catch {
                      alert("请输入有效的 HTTP(S) 音频链接");
                    }
                  }}
                >
                  添加链接
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                支持 MP3、WAV 等格式的 Base64 文件或 URL，最多 3 个音频
              </p>
            </div>
          </>
        )}
        <Textarea
          placeholder={
            isVideoModel
              ? "请输入视频内容、镜头、对白和声音等要求"
              : "Tell us how you want to edit the image"
          }
          className="resize-none h-[100px] text-foreground p-2 border-primary/50 bg-input"
          rows={4}
          value={drawData.prompt}
          onChange={(e) => setDrawData({ ...drawData, prompt: e.target.value })}
        />
      </div>

      <Button
        className="w-full cursor-pointer h-11 bg-primary hover:bg-primary/80 border border-primary/20 transition-all duration-300 text-primary-foreground"
        disabled={
          (isVideoModel
            ? !drawData.prompt.trim()
            : !drawData.prompt && drawData.urls.length === 0) ||
          uploading ||
          isGenerate
        }
        onClick={onGenerate}
      >
        {isGenerate ? (
          <div className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-5 w-5 text-primary-foreground"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span>生成中...</span>
          </div>
        ) : isVideoModel ? (
          "生成视频"
        ) : (
          "生成图像"
        )}
      </Button>
    </>
  );
};

export default Home;
