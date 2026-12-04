#ifdef ANIM_CHAR_X
if(vDiff<(vPosition.x+vOffset.x))discard;
#endif
#ifdef ANIM_CHAR_Y
if(vDiff>(vPosition.y+uFontLineHeight))discard;
#endif
#ifdef ANIM_WORD_X
if(vDiff<(vPosition.x+vOffset.x))discard;
#endif
#ifdef ANIM_WORD_Y
if(vDiff>(vPosition.y+uFontLineHeight))discard;
#endif
#ifdef ANIM_LINE_X
if(vDiff<(vPosition.x+vOffset.x))discard;
#endif
#ifdef ANIM_LINE_Y
if(vDiff>(vPosition.y+uFontLineHeight))discard;
#endif
