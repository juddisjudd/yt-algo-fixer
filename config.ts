export const CONFIG = {
  headless: true,
  maxVideosPerChannel: 2,
  minWatchRatio: 0.7,
  maxWatchRatio: 0.95,
  idleBetweenVideosMs: [8_000, 18_000],
  likeChance: 0.4, // 40% chance to like a video
  viewCommentsChance: 0.3, // 30% chance to scroll to comments
  userDataDir: `${process.env.LOCALAPPDATA}/yt-algo-fixer-profile`
};
