import {useEffect} from 'react';
import {stableWork} from './sessionModel';
export function useWorkDirty(data:unknown,baseline:unknown,onDirty?: (dirty:boolean)=>void,hasFiles=false){
 const dirty=hasFiles||stableWork(data)!==stableWork(baseline);
 useEffect(()=>{onDirty?.(dirty)},[dirty,onDirty]);
 return dirty;
}
