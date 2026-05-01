import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { ActivityIndicator, FlatList, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth.store';

interface Reply {
  id: string;
  userId: string;
  userName: string;
  userImage: string;
  text: string;
  timestamp: Date;
  depth: number;
  likes: number;
  isLiked: boolean;
  replies: Reply[];
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userImage: string;
  text: string;
  timestamp: Date;
  likes: number;
  isLiked: boolean;
  replies: Reply[];
  isExpanded?: boolean;
  shownRepliesCount?: number;
}

const INITIAL_REPLIES_SHOWN = 5;
const LOAD_MORE_REPLIES = 5;

const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  const formatTime = (date: Date) => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor(diff / (1000 * 60));

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const MAX_DEPTH = 5;

export default function CommentsScreen() {
  const router = useRouter();
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<{ 
    commentId: string; 
    userName: string;
    parentReplyId?: string;
  } | null>(null);

  const userImage = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100';

  const buildNestedReplies = (replies: any[], commentId: string, parentId: string | null, depth: number, userLikes: string[] = [], replyLikesMap: Record<string, number> = {}): Reply[] => {
    if (!replies) return [];
    return replies
      .filter((r) => {
        // Top-level replies: comment_id matches AND parent_reply_id is null
        if (parentId === null) {
          return r.comment_id === commentId && (r.parent_reply_id === null || r.parent_reply_id === undefined);
        }
        // Nested replies: parent_reply_id matches
        return r.parent_reply_id === parentId;
      })
      .map((r) => ({
        id: r.id,
        userId: r.user_id,
        userName: r.user?.first_name || 'Unknown',
        userImage: r.user?.avatar_url || userImage,
        text: r.content,
        timestamp: new Date(r.created_at),
        depth: Math.min(depth, MAX_DEPTH),
        likes: replyLikesMap[r.id] || 0,
        isLiked: userLikes.includes(r.id),
        replies: buildNestedReplies(replies, commentId, r.id, depth + 1, userLikes, replyLikesMap) || [],
      }));
  };

  useEffect(() => {
    const fetchComments = async () => {
      if (!postId) {
        setLoading(false);
        return;
      }

      try {
        const { data: commentsData, error } = await supabase
          .from('post_comments')
          .select('*, user:profiles(id, first_name, avatar_url)')
          .eq('post_id', postId)
          .order('created_at', { ascending: true });

        if (error) throw error;

        if (commentsData && commentsData.length > 0) {
          const commentIds = commentsData.map((c: any) => c.id);

          const { data: repliesData } = await supabase
            .from('comment_replies')
            .select('*, user:profiles(id, first_name, avatar_url)')
            .in('comment_id', commentIds)
            .order('created_at', { ascending: true });

          // Get user's comment likes and counts
          let userCommentLikes: string[] = [];
          let commentLikesMap: Record<string, number> = {};
          if (user) {
            const { data: commentLikesData } = await supabase
              .from('comment_likes')
              .select('comment_id')
              .eq('user_id', user.id);
            userCommentLikes = commentLikesData?.map((l) => l.comment_id) || [];
          }

          // Get all comment likes counts
          const { data: allCommentLikes } = await supabase
            .from('comment_likes')
            .select('comment_id');
          
          if (allCommentLikes) {
            allCommentLikes.forEach((l) => {
              commentLikesMap[l.comment_id] = (commentLikesMap[l.comment_id] || 0) + 1;
            });
          }

          // Get user's reply likes and counts
          let userReplyLikes: string[] = [];
          let replyLikesMap: Record<string, number> = {};
          if (user) {
            const { data: replyLikesData } = await supabase
              .from('reply_likes')
              .select('reply_id')
              .eq('user_id', user.id);
            userReplyLikes = replyLikesData?.map((l) => l.reply_id) || [];
          }

          // Get all reply likes counts
          const { data: allReplyLikes } = await supabase
            .from('reply_likes')
            .select('reply_id');
          
          if (allReplyLikes) {
            allReplyLikes.forEach((l) => {
              replyLikesMap[l.reply_id] = (replyLikesMap[l.reply_id] || 0) + 1;
            });
          }

          const mappedComments: Comment[] = commentsData.map((c: any) => {
            const commentReplies = repliesData ? (buildNestedReplies(repliesData, c.id, null, 1, userReplyLikes, replyLikesMap) || []) : [];
            return {
              id: c.id,
              userId: c.user_id,
              userName: c.user?.first_name || 'Unknown',
              userImage: c.user?.avatar_url || userImage,
              text: c.content,
              timestamp: new Date(c.created_at),
              likes: commentLikesMap[c.id] || 0,
              isLiked: userCommentLikes.includes(c.id),
              replies: commentReplies,
              isExpanded: false,
              shownRepliesCount: 0,
            };
          });
          setComments(mappedComments);
        } else {
          setComments([]);
        }
      } catch (error) {
        console.error('Error fetching comments:', error);
        setComments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();

    // Real-time subscription for comment replies
    const repliesChannel = supabase
      .channel('comment-replies')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comment_replies',
        },
        async (payload) => {
          // Fetch the new reply with user info
          const { data: replyData } = await supabase
            .from('comment_replies')
            .select('*, user:profiles(id, first_name, avatar_url)')
            .eq('id', payload.new.id)
            .single();

          if (replyData) {
            const findReplyDepth = (replies: Reply[], replyId: string): number => {
              for (const r of replies) {
                if (r.id === replyId) return r.depth;
                const found = findReplyDepth(r.replies || [], replyId);
                if (found > 0) return found;
              }
              return 0;
            };

            const parentReplyId = replyData.parent_reply_id;
            const parentDepth = parentReplyId
              ? findReplyDepth(comments, parentReplyId)
              : 0;
            const newDepth = Math.min(parentDepth + 1, MAX_DEPTH);

            const newReply: Reply = {
              id: replyData.id,
              userId: replyData.user_id,
              userName: replyData.user?.first_name || 'Unknown',
              userImage: replyData.user?.avatar_url || userImage,
              text: replyData.content,
              timestamp: new Date(replyData.created_at),
              depth: newDepth,
              replies: [],
            };

            // Add reply to the correct comment
            if (parentReplyId) {
              // Nested reply - find parent and add
              const addNestedReply = (comments: Comment[]): Comment[] => {
                return comments.map((c) => ({
                  ...c,
                  replies: addReplyToReplies(c.replies, parentReplyId, newReply),
                }));
              };
              const addReplyToReplies = (replies: Reply[], parentId: string, newR: Reply): Reply[] => {
                return replies.map((r) => {
                  if (r.id === parentId) {
                    return { ...r, replies: [...r.replies, newR] };
                  }
                  return { ...r, replies: addReplyToReplies(r.replies, parentId, newR) };
                });
              };
              setComments(addNestedReply(comments));
            } else {
              // Direct reply to comment - expand and show replies
              setComments((prev) =>
                prev.map((c) =>
                  c.id === replyData.comment_id
                    ? { 
                        ...c, 
                        replies: [...c.replies, newReply],
                        isExpanded: true,
                        shownRepliesCount: Math.min(c.replies.length + 1, INITIAL_REPLIES_SHOWN),
                      }
                    : c
                )
              );
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(repliesChannel);
    };
  }, [postId]);

  const handleComment = async () => {
    if (!commentText.trim() || !user || !postId) return;

    setSubmitting(true);
    try {
      const text = commentText.trim();
      const isReply = replyingTo !== null;

      if (isReply) {
        let dbParentReplyId = replyingTo.parentReplyId || null;
        
        // If parentReplyId exists, check if it's in DB
        if (dbParentReplyId) {
          const { data: parentExists } = await supabase
            .from('comment_replies')
            .select('id')
            .eq('id', dbParentReplyId)
            .single();
          
          if (!parentExists) {
            dbParentReplyId = null; // Parent doesn't exist in DB yet
          }
        }

        const { data: newReplyData, error } = await supabase
          .from('comment_replies')
          .insert({
            comment_id: replyingTo.commentId,
            user_id: user.id,
            content: text.replace(/^@\w+\s*/, '').trim(),
            parent_reply_id: dbParentReplyId,
          })
          .select()
          .single();

        if (error) throw error;

        const { data: profileData } = await supabase
          .from('profiles')
          .select('first_name, avatar_url')
          .eq('id', user.id)
          .single();

        const findReplyDepth = (replies: Reply[], replyId: string): number => {
          for (const r of replies) {
            if (r.id === replyId) return r.depth;
            const found = findReplyDepth(r.replies || [], replyId);
            if (found > 0) return found;
          }
          return 0;
        };

        const parentDepth = replyingTo.parentReplyId
          ? findReplyDepth(comments.find(c => c.id === replyingTo.commentId)?.replies || [], replyingTo.parentReplyId)
          : 0;
        const newDepth = Math.min(parentDepth + 1, MAX_DEPTH);

        const newReply: Reply = {
          id: newReplyData.id,
          userId: user.id,
          userName: profileData?.first_name || 'You',
          userImage: profileData?.avatar_url || userImage,
          text: text.replace(/^@\w+\s*/, '').trim(),
          timestamp: new Date(newReplyData.created_at),
          depth: newDepth,
          replies: [],
        };

        const addReplyToTree = (comments: Comment[]): Comment[] => {
          return comments.map((c) => {
            if (c.id === replyingTo.commentId) {
              const newReplies = replyingTo.parentReplyId
                ? addReplyToReplies(c.replies, replyingTo.parentReplyId, newReply)
                : [...c.replies, newReply];
              return {
                ...c,
                replies: newReplies,
                isExpanded: true,
                shownRepliesCount: Math.min(newReplies.length, INITIAL_REPLIES_SHOWN),
              };
            }
            return c;
          });
        };

        const addReplyToReplies = (replies: Reply[], parentId: string, newReply: Reply): Reply[] => {
          return replies.map((r) => {
            if (r.id === parentId) {
              return { ...r, replies: [...r.replies, newReply] };
            }
            return { ...r, replies: addReplyToReplies(r.replies, parentId, newReply) };
          });
        };

        setComments(addReplyToTree(comments));
        setReplyingTo(null);
      } else {
        const { data: newCommentData, error } = await supabase
          .from('post_comments')
          .insert({
            post_id: postId,
            user_id: user.id,
            content: text,
          })
          .select()
          .single();

        if (error) throw error;

        const { data: profileData } = await supabase
          .from('profiles')
          .select('first_name, avatar_url')
          .eq('id', user.id)
          .single();

        const newComment: Comment = {
          id: newCommentData.id,
          userId: user.id,
          userName: profileData?.first_name || 'You',
          userImage: profileData?.avatar_url || userImage,
          text: text,
          timestamp: new Date(newCommentData.created_at),
          likes: 0,
          isLiked: false,
          replies: [],
        };

        setComments([...comments, newComment]);
      }

      setCommentText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    const comment = comments.find(c => c.id === commentId);
    if (!comment || !user) return;

    const wasLiked = comment.isLiked;

    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? { ...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1 }
          : c
      )
    );

    try {
      if (!wasLiked) {
        await supabase.from('comment_likes').insert({ comment_id: commentId, user_id: user.id });
      } else {
        await supabase.from('comment_likes').delete().eq('comment_id', commentId).eq('user_id', user.id);
      }
    } catch (error) {
      console.error('Error toggling comment like:', error);
    }
  };

  const handleReply = (commentId: string, userName: string, parentReplyId?: string, depth: number = 0) => {
    if (depth >= MAX_DEPTH) return;
    setReplyingTo({ commentId, userName, parentReplyId: parentReplyId || undefined });
    setCommentText(`@${userName} `);
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setCommentText('');
  };

  const getTotalRepliesCount = (replies: Reply[]): number => {
    let count = replies?.length || 0;
    replies?.forEach((r) => {
      count += getTotalRepliesCount(r.replies || []);
    });
    return count;
  };

  const toggleReplies = (commentId: string) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        
        const totalReplies = getTotalRepliesCount(c.replies);
        
        if (c.isExpanded) {
          return { ...c, isExpanded: false, shownRepliesCount: 0 };
        } else {
          const shown = Math.min(totalReplies, INITIAL_REPLIES_SHOWN);
          return { ...c, isExpanded: true, shownRepliesCount: shown };
        }
      })
    );
  };

  const loadMoreReplies = (commentId: string) => {
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        
        const totalReplies = getTotalRepliesCount(c.replies);
        const newShown = Math.min(c.shownRepliesCount + LOAD_MORE_REPLIES, totalReplies);
        return { ...c, shownRepliesCount: newShown };
      })
    );
  };

  const handleLikeReply = async (replyId: string, commentId: string) => {
    const findAndToggleLike = (replies: Reply[]): Reply[] => {
      return replies.map((r) => {
        if (r.id === replyId) {
          return {
            ...r,
            isLiked: !r.isLiked,
            likes: r.isLiked ? r.likes - 1 : r.likes + 1,
          };
        }
        return { ...r, replies: findAndToggleLike(r.replies || []) };
      });
    };

    // Find current state
    let currentReply: Reply | undefined;
    const findReply = (replies: Reply[]): Reply | undefined => {
      for (const r of replies) {
        if (r.id === replyId) return r;
        const found = findReply(r.replies || []);
        if (found) return found;
      }
      return undefined;
    };
    currentReply = findReply(comments);

    if (!currentReply || !user) return;

    const wasLiked = currentReply.isLiked;

    // Optimistic update
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          return { ...c, replies: findAndToggleLike(c.replies) };
        }
        return c;
      })
    );

    try {
      if (!wasLiked) {
        await supabase.from('reply_likes').insert({
          reply_id: replyId,
          user_id: user.id,
        });
      } else {
        await supabase.from('reply_likes').delete()
          .eq('reply_id', replyId)
          .eq('user_id', user.id);
      }
    } catch (error) {
      console.error('Error toggling reply like:', error);
      // Revert on error
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === commentId) {
            return {
              ...c,
              replies: findAndToggleLike(c.replies),
            };
          }
          return c;
        })
      );
    }
  };

  const renderReply = (reply: Reply, commentId: string) => {
    const indentation = (reply.depth - 1) * 12;
    const childReplies = reply.replies || [];
    return (
      <View key={reply.id} style={{ marginLeft: indentation }}>
        <View className="flex-row mt-2">
          <Image source={{ uri: reply.userImage }} className="w-6 h-6 rounded-full" />
          <View className="ml-2 flex-1">
            <View className="flex-row items-center">
              <Text className="text-sm font-medium text-gray-900">{reply.userName}</Text>
              <Text className="text-xs text-gray-400 ml-2">{formatTime(reply.timestamp)}</Text>
            </View>
            <Text className="text-sm text-gray-700 mt-0.5">{reply.text}</Text>
            <View className="flex-row items-center mt-1">
              <TouchableOpacity
                className="flex-row items-center mr-3"
                onPress={() => handleLikeReply(reply.id, commentId)}
              >
                <Ionicons
                  name={reply.isLiked ? 'heart' : 'heart-outline'}
                  size={14}
                  color={reply.isLiked ? '#F59245' : '#666'}
                />
                {reply.likes > 0 && (
                  <Text className={`text-xs ml-1 ${reply.isLiked ? 'text-[#F59245]' : 'text-gray-500'}`}>
                    {reply.likes}
                  </Text>
                )}
              </TouchableOpacity>
              {reply.depth < MAX_DEPTH && (
                <TouchableOpacity onPress={() => handleReply(commentId, reply.userName, reply.id, reply.depth)}>
                  <Text className="text-xs text-gray-500 font-medium">Reply</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
        {childReplies.length > 0 && childReplies.map((r) => renderReply(r, commentId))}
      </View>
    );
  };

  const renderComment = ({ item }: { item: Comment }) => (
    <View className="px-4 py-3 border-b border-gray-100">
      <View className="flex-row">
        <Image source={{ uri: item.userImage }} className="w-8 h-8 rounded-full" />
        <View className="ml-2 flex-1">
          <View className="flex-row items-center">
            <Text className="font-medium text-gray-900 text-sm">{item.userName}</Text>
            <Text className="text-xs text-gray-400 ml-2">{formatTime(item.timestamp)}</Text>
          </View>
          <Text className="text-gray-700 mt-1">{item.text}</Text>
          <View className="flex-row items-center mt-2">
            <TouchableOpacity className="flex-row items-center mr-4" onPress={() => handleLikeComment(item.id)}>
              <Ionicons
                name={item.isLiked ? 'heart' : 'heart-outline'}
                size={16}
                color={item.isLiked ? '#F59245' : '#666'}
              />
              <Text className={`text-xs ml-1 ${item.isLiked ? 'text-[#F59245]' : 'text-gray-500'}`}>
                {item.likes}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleReply(item.id, item.userName)}>
              <Text className="text-xs font-medium text-gray-500">Reply</Text>
            </TouchableOpacity>
          </View>

          {item.replies.length > 0 && (
            <View className="mt-3 pl-3 border-l-2 border-gray-200">
              {item.isExpanded ? (
                <>
                  {item.replies.slice(0, item.shownRepliesCount).map((reply) => renderReply(reply, item.id))}
                  {item.shownRepliesCount < getTotalRepliesCount(item.replies) && (
                    <TouchableOpacity
                      className="mt-2"
                      onPress={() => loadMoreReplies(item.id)}
                    >
                      <Text className="text-xs text-[#F59245] font-medium">
                        View {getTotalRepliesCount(item.replies) - item.shownRepliesCount} more comment{getTotalRepliesCount(item.replies) - item.shownRepliesCount > 1 ? 's' : ''}
                      </Text>
                    </TouchableOpacity>
                  )}
                  {item.shownRepliesCount >= getTotalRepliesCount(item.replies) && (
                    <TouchableOpacity
                      className="mt-2"
                      onPress={() => toggleReplies(item.id)}
                    >
                      <Text className="text-xs text-gray-500 font-medium">Hide comments</Text>
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <TouchableOpacity
                  className="mt-1"
                  onPress={() => toggleReplies(item.id)}
                >
                  <Text className="text-xs text-[#F59245] font-medium">
                    View {getTotalRepliesCount(item.replies)} comment{getTotalRepliesCount(item.replies) > 1 ? 's' : ''}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold ml-2">Comments</Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#F59245" />
        </View>
      ) : (
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          renderItem={renderComment}
          ListEmptyComponent={
            <View className="items-center py-10">
              <Ionicons name="chatbubbles-outline" size={48} color="#ddd" />
              <Text className="text-gray-500 mt-2">No comments yet</Text>
              <Text className="text-gray-400 text-sm">Be the first to comment!</Text>
            </View>
          }
        />
      )}

      <View className="px-4 py-3 border-t border-gray-200 pb-4 bg-white">
        {replyingTo && (
          <View className="flex-row items-center mb-2">
            <Text className="text-xs text-gray-500">Replying to </Text>
            <Text className="text-xs font-medium text-[#F59245]">@{replyingTo.userName}</Text>
            <TouchableOpacity onPress={cancelReply} className="ml-auto">
              <Ionicons name="close-circle" size={18} color="#999" />
            </TouchableOpacity>
          </View>
        )}
        <View className="flex-row items-center">
          <Image source={{ uri: userImage }} className="w-8 h-8 rounded-full" />
          <TextInput
            value={commentText}
            onChangeText={setCommentText}
            placeholder={replyingTo ? `Reply to @${replyingTo.userName}...` : 'Add a comment...'}
            className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-gray-800 ml-2"
            placeholderTextColor="#999"
            onSubmitEditing={handleComment}
            returnKeyType="send"
          />
          <TouchableOpacity
            className={`ml-2 p-2 rounded-full ${commentText.trim() ? 'bg-[#F59245]' : 'bg-gray-200'}`}
            onPress={handleComment}
            disabled={!commentText.trim() || submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons name="send" size={20} color={commentText.trim() ? 'white' : '#999'} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}