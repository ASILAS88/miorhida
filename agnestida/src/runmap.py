import sys;from run import go
t=sys.argv[1];go(open('map.js').read().replace('__T__',t).replace('__M__','1'),None)
