"""Run with python test_engineering.py. Only execute trusted repository fixtures."""
import html, contextlib, io, json, pathlib
tracks=json.loads(pathlib.Path(__file__).with_name('data').joinpath('engineering.json').read_text())
ids=set()
count=0
for track in tracks:
    assert len(track['lessons'])>=3 and track['project']
    for lesson in track['lessons']:
        quiz,lab=lesson['challenges']
        for row in [lesson,quiz,lab]:
            assert row['id'] not in ids
            ids.add(row['id'])
        assert html.unescape(quiz['options'][int(quiz['correctId'])]['text'])==lab['testCases'][1]['want']
        for case in lab['testCases']:
            for key,passes in [('solution',True),('starterCode',False)]:
                with contextlib.redirect_stdout(io.StringIO()) as output:
                    exec(lab[key]+'\n'+case['callCode'],{})
                if passes:
                    assert output.getvalue().strip()==case['expectedOutput'],lab['id']
                # An empty function may pass an individual None fixture.
            count+=1
print(len(tracks),'tracks,',len(ids)//3,'lessons,',count,'reference checks passed')
