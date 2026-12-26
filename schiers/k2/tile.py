import sys;from PIL import Image
n=sys.argv[2:];c=2 if len(n)<5 else 3;W=960 if c==2 else 660;H=W*9//16;o=Image.new('RGB',(c*W,-(-len(n)//c)*H))
for i,k in enumerate(n):o.paste(Image.open(f'/home/claude/schiers/k2/shot_{k}.jpg').resize((W,H)),((i%c)*W,(i//c)*H))
o.save(sys.argv[1])
