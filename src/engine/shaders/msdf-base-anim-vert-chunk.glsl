float progress=(1.-uProgress);
#ifdef ANIM_CHAR_X
transformedPos.x-=textAnimation(aSize.x,aIndex,uStagger)*progress;vDiff=transformedPos.x;
#endif
#ifdef ANIM_CHAR_Y
transformedPos.y+=textAnimation(uFontLineHeight,aIndex,uStagger)*progress;vDiff=transformedPos.y;
#endif
#ifdef ANIM_WORD_X
transformedPos.x-=textAnimation(aSize.x,aWord,uStagger)*progress;vDiff=transformedPos.x;
#endif
#ifdef ANIM_WORD_Y
transformedPos.y+=textAnimation(uFontLineHeight,aWord,uStagger)*progress;vDiff=transformedPos.y;
#endif
#ifdef ANIM_LINE_X
transformedPos.x-=textAnimation(aSize.x,aLine,uStagger)*progress;vDiff=transformedPos.x;
#endif
#ifdef ANIM_LINE_Y
transformedPos.y+=textAnimation(uFontLineHeight,aLine,uStagger)*progress;vDiff=transformedPos.y;
#endif
